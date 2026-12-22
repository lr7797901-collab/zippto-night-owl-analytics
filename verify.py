"""Independent DuckDB pass over original source CSVs. Run from project root."""
import duckdb,sys,json
from pathlib import Path
import numpy as np,pandas as pd
db=duckdb.connect()
root=Path(sys.argv[1])
for name in ['orders','stores','experiment_assignment','cost_rider_by_hour','customers']:
    db.read_csv(str(root/(name+'.csv')),all_varchar=True).create_view(name)
sql=db.sql
sql("""create table ledger as
with normalized as (
select distinct order_id,o.customer_id,o.store_id,s.city,status,is_test,
case when ends_with(created_at,'Z') then cast(created_at as timestamptz) at time zone 'Asia/Kolkata'
else cast(created_at as timestamp) end as placed,
gmv::decimal(14,2) amount, discount::decimal(14,2) promo, delivery_fee::decimal(14,2) fee,
(delivered_minutes::double<=promised_minutes::double)::int timely
from orders o join stores s using(store_id)),
credits as (select replace(order_id,'-R','') as parent,-amount credit from normalized where status='REFUNDED')
select n.*,coalesce(credit,0) refunded,hour(placed)<4 as night,
floor(date_diff('day',date '2026-09-28',placed)/7)+1 as wk,
0.22*(amount-promo)+fee-rider_cost_per_order::decimal(8,2)-7 as unit
from normalized n left join credits on order_id=parent join cost_rider_by_hour h on hour(n.placed)=h.hour::int
where status='DELIVERED' and is_test='False'""")
sql('create view launched as select * from ledger where wk>=1')
sql("""create view costs as select city,count(*)*2300*56 as fixed from stores where night_enabled='True' group by city""")
def check(label,query,target,atol=0.000001):
    values=sql(query).df().to_numpy(float).flatten()
    np.testing.assert_allclose(values,np.array(target).flatten(),atol=atol,rtol=0)
    print(label,'PASS',values.tolist())
check('Q1','select count(*),count(distinct order_id) from ledger',[316981]*2)
check('Q2','select sum(amount-refunded) from launched group by city order by 1 desc',[32123771.74,29164027.49,17017372.66,16815852.52])
check('Q3','select 100*avg(night::int) from launched',16.890391)
check('Q4–6,9','''select avg(amount),avg(timely)*100,(sum(unit)-if(night,(select sum(fixed) from costs),0))/count(*),100*sum(refunded)/sum(amount) from launched group by night order by night desc''',[475.075972,80.312170,-21.521775,2.718752,575.300771,66.584016,97.174278,1.810398])
check('Q7','select (sum(unit)-max(fixed))/count(*) from launched join costs using(city) where night group by city order by city',pd.read_csv('results/cities.csv').sort_values('city').cm)
check('Q8','select 100*avg((n>=2)::int) from (select customer_id,count(*) n from launched where night group by customer_id)',85.715879)
check('Q10–11',"""select count(*)-count(distinct order_id),count(*) filter(where source_system='legacy_pos') from orders""",[3702,102224])
sql("""create table users as select e.customer_id,c.city,experiment_group,count(l.order_id) as freq,
count(l.order_id) filter(where wk=8) lastweek,coalesce(sum(unit),0) as cm
from experiment_assignment e join customers c using(customer_id) left join launched l on e.customer_id=l.customer_id and night group by all""")
check('Q12',"""with x as (select avg(freq) filter(where experiment_group='free_delivery') a,avg(freq) filter(where experiment_group='control') b from users) select a,b,100*(a/b-1) from x""",[.746706,.650129,14.854998])
check('Week 8 & CM','select avg(lastweek),avg(cm) from users group by experiment_group order by experiment_group',[.084250311,40.29844,.084225993,27.82105],.00001)
check('Paid scenario',"""select count(*)*avg(cm) filter(where experiment_group='control')-max(fixed) from users join costs using(city) group by city order by city""",pd.read_csv('results/scenario.csv').query("policy=='control'").sort_values('city').estimate)
print('Snapshot v1.1 • expected outputs from the first analysis, not an official key.')
