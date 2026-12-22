from pathlib import Path
import pandas as pd,numpy as np,sqlite3,json,sys
from scipy import stats
root=Path(sys.argv[1]); out=Path('results');out.mkdir(exist_ok=True)
def read(name):return pd.read_csv(root/(name+'.csv'))
o=read('orders');s=read('stores');u=read('experiment_assignment').merge(read('customers'),validate='1:1').set_index('customer_id')
c=json.loads((root/'cost_sheet.json').read_text(encoding='utf8'))
utc=o.created_at.str.endswith('Z')
assert utc.equals(o.source_system.eq('legacy_pos'))
o['ts']=pd.to_datetime(o.created_at.str.rstrip('Z'),format='mixed')+pd.to_timedelta(utc.astype(int)*330,unit='m')
o['canonical']=o.store_id.map(s.set_index('store_id').city)
print('raw,utc,city fixes,duplicates',len(o),utc.sum(),(o.city!=o.canonical).sum(),o.order_id.duplicated().sum())
print(o[o.order_id.duplicated()].status.value_counts())
assert not o.drop(columns=['city','created_at','source_system']).drop_duplicates().order_id.duplicated().any()
a=o.drop_duplicates('order_id').copy();a.city=a.canonical
print(pd.crosstab(a.status,a.is_test))
a=a[~a.is_test];r=a[a.status=='REFUNDED'].copy();r.index=r.order_id.str.replace('-R$','',regex=True)
d=a[a.status=='DELIVERED'].copy()
print('unmatched refunds',(~r.index.isin(d.order_id)).sum())
d['refund']=-d.order_id.map(r.gmv).fillna(0)
d['h']=d.ts.dt.hour;d['band']=np.where(d.h<4,'Night','Day');d['week']=(d.ts-pd.Timestamp('2026-09-28')).dt.days//7+1
d['date']=d.ts.dt.date
d['ontime']=(d.delivered_minutes<=d.promised_minutes).astype(int)
d['rider']=d.h.map(read('cost_rider_by_hour').set_index('hour').rider_cost_per_order)
d['revenue']=c['gross_margin_on_goods']*(d.gmv-d.discount)+d.delivery_fee
d['variable']=d.revenue-d.rider-c['packaging_cost_per_order']
d['arm']=d.customer_id.map(u.experiment_group)
assert d[['arm','city','rider','delivered_minutes']].notna().all().all()
print(d.ts.min(),d.ts.max(),len(u),u.assigned_at.value_counts(),(u.signup_date>'2026-09-28').sum())
p=d[d.week>0].copy();n=p[p.h<4].copy()
print(n.groupby(['arm','delivery_fee']).size())
f=s[s.night_enabled].merge(pd.DataFrame({'date':pd.date_range('2026-09-28',d.ts.max().normalize()).date}),how='cross')
f['cost']=c['night_store_cost_per_store_per_night_inr']
keys=['store_id','date']
f=f.merge(n.groupby(keys).size().rename('orders').reset_index(),how='left',on=keys).fillna(0)
assert f.orders.sum()==len(n)
print(len(f),sum(f.orders==0),len(n))
db=sqlite3.connect(':memory:')
for name,t in [('raw',o[['order_id','created_at']]),('clean',d[['order_id']]),('post',p[['order_id','customer_id','city','gmv','refund','band','ontime','variable']]),('fixed',f),('users',u.reset_index())]:t.to_sql(name,db,index=False)
with open(out/'answers.md','w',encoding='utf8') as file:
 print('# Zippto | 12 answers and executable SQLite queries\n\n|Q|Result|SQL|\n|---|---|---|',file=file)
 for i,q in enumerate(Path('questions.sql').read_text(encoding='utf8').strip().strip(';').split(';'),1):
    ans=pd.read_sql(q,db);print(i,ans.to_string(index=False))
    print('|',i,'|', ' / '.join(ans.round(6).to_string(index=False).splitlines()),'| `'+q.strip()+'` |',file=file)
p=p.merge(f[keys+['cost','orders']],how='left',on=keys,validate='m:1')
p['fixed']=np.where(p.h<4,p.cost/p.orders,0);p['cm']=p.variable-p.fixed
assert np.isclose(p.fixed.sum(),f.cost.sum())
print(p.groupby('band')[['gmv','discount','delivery_fee','revenue','rider','variable','fixed','cm']].mean().to_string())
print(p.groupby('band').cm.sum())
city=p[p.h<4].groupby('city').agg(volume=('gmv','size'),variable=('variable','mean'),fixed=('fixed','sum'),cm=('cm','mean'),total=('cm','sum'))
city['actual_per_store_night']=city.volume/(city.fixed/2300)
city['break_even']=2300/city.variable.where(city.variable>0)
print(city.to_string());city.to_csv(out/'cities.csv')
u['prior']=d[d.week<=0].groupby('customer_id').size()
u['day']=p[p.h>=4].groupby('customer_id').size()
u['all_cm']=p.groupby('customer_id').variable.sum()
u['day_cm']=p[p.h>=4].groupby('customer_id').variable.sum()
u['frequency']=n.groupby('customer_id').size()
u['margin']=n.groupby('customer_id').variable.sum()
u['sales']=n.groupby('customer_id').gmv.sum()
u=u.join(n.groupby(['customer_id','week']).size().unstack()).fillna(0)
u['conversion']=u.frequency.gt(0).astype(float)
u['late_minus_early']=(u[7]+u[8]-u[1]-u[2])/2
a,b=[u[u.experiment_group==g] for g in ['free_delivery','control']]
print(len(a),len(b),stats.chisquare([len(a),len(b)]),stats.chi2_contingency(pd.crosstab(u.city,u.experiment_group))[1])
rows=[]
for k in ['prior','conversion','frequency','AOV','margin','day','day_cm','all_cm',*range(1,9),'late_minus_early']:
 def est(t):
    if k=='AOV':
        m=t.sales.sum()/t.frequency.sum();v=(t.sales-m*t.frequency)/t.frequency.mean()
    else:m=t[k].mean();v=t[k]
    return m,v.var()/len(t)
 x,v=est(a);y,w=est(b);se=np.sqrt(v+w);diff=x-y
 rows.append([k,x,y,diff,diff-1.96*se,diff+1.96*se,2*stats.norm.sf(abs(diff/se))])
res=pd.DataFrame(rows,columns=['metric','free','control','delta','low','high','p'])
print(res.round(5).to_string(index=False));res.to_csv(out/'experiment.csv',index=False)
print(u.groupby('conversion')[['prior','day']].mean())
assert u.city.reindex(d.customer_id).tolist()==d.city.tolist()
sc=[]
for cityname,t in u.groupby('city'):
 for arm,g in t.groupby('experiment_group'):
    scale=len(t);m=g.margin.mean()*scale-515200;err=1.96*g.margin.sem()*scale
    sc.append([cityname,arm,m,m-err,m+err])
scenario=pd.DataFrame(sc,columns=['city','policy','estimate','low','high'])
print(scenario);scenario.to_csv(out/'scenario.csv',index=False)
print('repeat counts',sum(u.frequency>=2),sum(u.frequency>0))
print('post orders',len(p),'raw exact',o.duplicated().sum(),'night pre',sum((d.week<1)&(d.h<4)))
print('naive times would change band',sum((pd.to_datetime(o.created_at.str.rstrip('Z'),format='mixed').dt.hour<4)!=(o.ts.dt.hour<4)))
print('city fixes delivered',sum(d.city!=o.loc[d.index,'city']))
print('refund sensitivity', (p.cm-.22*p.refund).groupby(p.band).mean())
print('rider mismatch',sum(d.rider_id.map(read('riders').set_index('rider_id').city)!=d.city))
w=n.groupby(['week','city']).size().unstack()
models={'last':lambda x:x.iloc[-1],'mean4':lambda x:x.tail(4).mean(),'mean_all':lambda x:x.mean()}
errors={k:np.mean([np.abs(w.iloc[i:min(i+4,8)]-fn(w.iloc[:i])).values.mean() for i in range(4,8)]) for k,fn in models.items()}
print('MAE by origin, equal weight',errors)
best=min(errors,key=errors.get);fc=models[best](w)
print(w,fc,fc.sum())
w.to_csv(out/'weekly.csv');pd.DataFrame([fc]*4,index=[9,10,11,12]).to_csv(out/'forecast.csv',index_label='week')
p['buyer']=pd.factorize(p.customer_id)[0]
p['hour']=p.h
p['period']=np.select([p.h<4,p.h<6,p.h<22],['00–04','04–06','06–22'],default='22–24')
p.groupby(['city','period']).agg(orders=('gmv','size'),gmv=('gmv','mean'),discount=('discount','mean'),delivery_fee=('delivery_fee','mean'),revenue=('revenue','mean'),rider=('rider','mean'),fixed=('fixed','mean'),cm=('cm','mean')).assign(packaging=7).to_csv(out/'bridge.csv')
p[['city','store_id','week','hour','period','arm','band','buyer','gmv','cm','ontime','refund','variable','fixed']].to_parquet(out/'explore.parquet',index=False)
