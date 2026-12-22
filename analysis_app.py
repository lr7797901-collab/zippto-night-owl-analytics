from pathlib import Path
import pandas as pd
import streamlit as st
st.set_page_config(page_title='Zippto | Night Owl',layout='wide')
root=Path(__file__).parent/'results'
@st.cache_data
def data():
    return pd.read_parquet(root/'explore.parquet')
d=data()
import altair as alt
st.markdown("""<style>.block-container{max-width:1300px;padding-top:3rem} [data-testid=stMetricValue]{font-size:clamp(1rem,1.7vw,1.7rem);font-weight:650} [data-testid=stMetric]{padding:12px;background:#eff6f5;border-radius:10px}h1,h2,h3{letter-spacing:-.03em}</style>""",unsafe_allow_html=True)
st.caption('ZIPPTO    /    NIGHT OWL      ·      28 SEP – 22 NOV 2026      ·      IST')
page=st.radio('Workspace',['Decision','Operations','Fee experiment','Simulator','Demand outlook','Ask the data'],horizontal=True,label_visibility='collapsed')
def csv(name):return pd.read_csv(root/(name+'.csv'))
cities=csv('cities').set_index('city').sort_values('cm',ascending=False)
paid=csv('scenario').query("policy=='control'").set_index('city').loc[cities.index]
def money(x):return ('−' if x<-.5 else '')+f'₹{abs(x):,.0f}'
def cards(items):
    for col,(name,value) in zip(st.columns(len(items)),items):col.metric(name,value)
def change_chart():
    w=csv('experiment').iloc[8:16].copy();w['Week']=range(1,9)
    for k in ['low','high','delta']:w[k]*=1000
    base=alt.Chart(w).encode(x=alt.X('Week:O',title='Week since launch'),tooltip=['Week',alt.Tooltip('delta:Q',format='.2f'),alt.Tooltip('low:Q',format='.2f'),alt.Tooltip('high:Q',format='.2f')])
    area=base.mark_area(color='#bce3db',opacity=.65).encode(y=alt.Y('low:Q',title='Extra orders / 1,000 assigned users'),y2='high:Q')
    line=base.mark_line(point=True,color='#006d62',strokeWidth=3).encode(y='delta:Q')
    zero=alt.Chart(pd.DataFrame({'zero':[0]})).mark_rule(color='#546577',strokeDash=[4,4]).encode(y='zero:Q')
    st.altair_chart((area+zero+line).properties(height=235),width='stretch')
    st.caption('Free minus paid. Shading shows pointwise 95% confidence intervals.')
if page=='Decision':
    st.title('Restore the fee. Test a smaller night network.')
    st.write('Each night order earned ₹48.71 before store costs. At 32.75 orders per store-night, each delivery had to cover ₹70.23 of staffing and store costs.')
    cards([('Night contribution',money(cities.total.sum())),('Night CM / order','−₹21.52'),('Order lift','+14.85%'),('Night CM / user change','−₹12.48')])
    left,right=st.columns(2,gap='large')
    with left:
        st.subheader('The waiver lost its early lift')
        change_chart()
        st.write('Week eight showed no detectable lift. An effect of roughly −6 to +6 orders per 1,000 users remains plausible.')
    with right:
        st.subheader('Would a ₹25 fee cover costs?')
        z=paid.reset_index();z['tone']=['#007567' if r.low>0 else '#b34729' if r.high<0 else '#af7809' for r in z.itertuples()]
        v=alt.Chart(z).encode(y=alt.Y('city:N',sort=list(cities.index),title=None),tooltip=['city',alt.Tooltip('estimate:Q',format=',.0f'),alt.Tooltip('low:Q',format=',.0f'),alt.Tooltip('high:Q',format=',.0f')])
        bars=v.mark_rule(strokeWidth=4,color='#92a9b9').encode(x=alt.X('low:Q',title='Projected eight-week contribution (₹)',axis=alt.Axis(format='~s')),x2='high:Q')
        dots=v.mark_circle(size=130,opacity=1).encode(x='estimate:Q',color=alt.Color('tone:N',scale=None))
        zero=alt.Chart(pd.DataFrame({'zero':[0]})).mark_rule(strokeDash=[4,4]).encode(x='zero:Q')
        st.altair_chart((bars+dots+zero).properties(height=235),width='stretch')
        st.caption('Control behaviour scaled to each city. Lines show 95% sampling intervals.')
        st.write('Only Bengaluru clears zero across its interval. Mumbai needs a paid trial. Test consolidation in Gurugram and Hyderabad.')
    st.divider()
    st.subheader('How much demand does each store need?')
    view=pd.DataFrame({'Actual orders / night':cities.actual_per_store_night,'Break-even orders':cities.break_even,'CM / order ₹':cities.cm,'Current CM ₹':cities.total,'All paid CM ₹':paid.estimate})
    st.dataframe(view.round(2),width='stretch')
    st.caption('Break-even uses observed pricing and order mix. Paid projections assume the same network and no spillovers. Open Simulator to stress-test assumptions.')
    st.stop()
if page=='Simulator':
    st.title('When would a night shift break even?')
    st.write('Start with observed demand or the randomized fee groups. Adjust demand separately to test what happens if customers leave or routes get longer.')
    a,b=st.columns([1,2],gap='large')
    with a:
        city=st.selectbox('City',cities.index)
        mode=st.radio('Demand baseline',['Observed mix','Everyone pays ₹25','Everyone pays ₹0'])
        x=d[(d.city==city)&(d.band=='Night')]
        if mode!='Observed mix':
            arm='control' if '25' in mode else 'free_delivery'
            x=x[x.arm==arm]
            before=csv('scenario').query('city==@city and policy==@arm').estimate.iloc[0]+515200
            count=before/x.variable.mean()
        else:count=len(x)
        sites=st.slider('Night stores',1,4,4)
        demand=st.slider('Demand change (%)',-80,80,0,5)
        fee=st.number_input('Average fee collected (₹)',0.,60.,(float((x.arm=='control').mean()*25)),key='fee'+mode+city)
        rider=st.number_input('Rider cost (₹)',0.,150.,58.)
        pack=st.number_input('Packaging (₹)',0.,50.,7.)
        basket=st.slider('Basket change (₹)',-200,200,0,10)
    with b:
        unit=x.variable.mean()+fee-25*(x.arm=='control').mean()+.22*basket+65-rider-pack
        vol=count*(1+demand/100);fixed=sites*56*2300;cm=unit*vol-fixed
        st.subheader(city+'  ·  eight-week scenario')
        cards([('Contribution',money(cm)),('Change vs actual',money(cm-cities.loc[city,'total'])),('CM / order',f'₹{cm/vol:.2f}')])
        st.write(f'**{vol:,.0f} orders** at ₹{unit:.2f} each before ₹{fixed:,.0f} in store costs.')
        if unit>0:
            st.info(f'Break-even requires {2300/unit:.1f} orders per store-night. This scenario delivers {vol/sites/56:.1f}.')
        else:st.warning('Each additional order loses money before fixed costs.')
        curve=pd.DataFrame({'Demand change (%)':range(-80,81,5)})
        curve['Contribution ₹']=unit*count*(1+curve.iloc[:,0]/100)-fixed
        curve['Break-even ₹']=0
        st.line_chart(curve.set_index('Demand change (%)'),color=['#08786a','#b46c49'],height=245)
        st.caption('Assumptions • Store cost ₹2,300 per night is fully avoidable. Closing sites does not automatically remove demand. Discounts stay fixed in rupees. Only ₹0 and ₹25 were tested. Changing the fee input alone holds volume constant.')
    st.stop()
st.title(page)
if page=='Fee experiment':
    st.subheader('Did free delivery pay for itself?')
    change_chart()
    st.write('42,000 assigned users, including non-buyers. Night orders rose 14.85%, but contribution before shared store costs fell ₹12.48 per assigned user.')
    e=csv('experiment')
    st.line_chart(e.iloc[8:16].set_index('metric')[['free','control']],x_label='Week',y_label='Night orders per assigned user')
    st.caption('Free minus control • 95% pointwise intervals • monetary metrics in ₹ • conversion shown as a proportion. Rows 1–8 are weekly orders/user.')
    st.dataframe(e.assign(p=e.p.map(lambda p:'<0.001' if p<.001 else f'{p:.4f}')),hide_index=True)
    st.subheader('What if everyone faced the same fee?')
    st.write('Eight-week city contribution in ₹ after fixed costs. Control = ₹25. Each arm is extrapolated to all assigned users in its city, assuming unchanged capacity and no spillovers. Intervals cover sampling error only.')
    st.dataframe(csv('scenario').round(),hide_index=True)
    st.stop()
if page=='Demand outlook':
    st.subheader('Four weeks under the current fee mix')
    w=csv('weekly').set_index('week');f=csv('forecast').set_index('week')
    st.line_chart(pd.concat([w,f]),x_label='Week • forecast starts in week 9',y_label='Night orders')
    st.dataframe(f.assign(Total=f.sum(axis=1)))
    st.write('14,152 orders over weeks 9–12. Repeating the latest week had the lowest backtest error across four rolling origins. Only one origin covers a full four weeks. Reforecast after a fee change.')
    st.stop()
cols=st.columns(4)
x=d
for col,key,label in zip(cols,['city','period','week','arm'],['City','Hour band · IST','Week','Experiment group']):
    val=col.multiselect(label,sorted(d[key].unique()),placeholder='All')
    if val:x=x[x[key].isin(val)]
if x.empty:st.info('No orders in this selection. Clear a filter to continue.');st.stop()
def summary(g):
    return {'Orders':len(g),'GMV':g.gmv.sum(),'AOV':g.gmv.mean(),'CM/order':g.cm.mean(),'Repeat %':100*g.buyer.value_counts().ge(2).mean(),'On time %':100*g.ontime.mean(),'Total CM':g.cm.sum(),'Net GMV':g.gmv.sum()-g.refund.sum(),'Refund %':100*g.refund.sum()/g.gmv.sum()}
def table(g,key):
    return pd.DataFrame({k:summary(t) for k,t in g.groupby(key)}).T.rename_axis(key).round(2)
if page=='Ask the data':
    st.write('Ask about an order metric for the selection above. Try “Night margin by city” or “Day repeat by week”. This is a rule-based query tool.')
    for role,msg in st.session_state.get('history',[]):
        st.chat_message(role).write(msg)
    q=st.chat_input('Ask about orders, GMV, AOV, margin, repeat, refunds or on-time')
    if q:
        import re
        s=re.sub(r'[^a-z0-9]+',' ',q.lower()).strip();z=x
        for key in ['night','day']:
            if key in s.split():z=z[z.band.str.lower()==key]
        for city in d.city.unique():
            if city.lower() in s:z=z[z.city==city]
        if 'control' in s or 'paid' in s:z=z[z.arm=='control']
        if 'free' in s:z=z[z.arm=='free_delivery']
        week=re.search(r'week (\d+)',s)
        if week:z=z[z.week==int(week[1])]
        by=next((k for k in ['week','store','hour','city','group'] if 'by '+k in s or 'which '+k in s),'band')
        met=next((v for k,v in [('total margin','Total CM'),('margin','CM/order'),('cm','CM/order'),('average order value','AOV'),('aov','AOV'),('repeat','Repeat %'),('refund','Refund %'),('on time','On time %'),('net gmv','Net GMV'),('gmv','GMV'),('order','Orders')] if k in s),None)
        ans='Try “night margin by city” or “night orders by week”. Use the filters above to refine the selection.'
        if z.empty:ans='No matching orders. Check the active filters.'
        elif any(k in s for k in ['forecast','why','predict','profit','lift','how much more','per user','versus','compare','median','before launch','break even']):ans='This comparison needs a dedicated analysis. Use the Fee experiment, Simulator or Demand outlook tab.'
        elif met:
            ans=table(z,{'group':'arm','store':'store_id'}.get(by,by))[[met]].reset_index()
            if any(k in s for k in ['lowest','worst','least','highest','most','best']):ans=ans.sort_values(met,ascending=any(k in s for k in ['lowest','worst','least']))
            ans['Scope']=f'{len(z):,} matching orders • '+', '.join(sorted(z.city.unique()))+' • '+', '.join(z.band.unique())+' • '+', '.join(z.arm.unique())+' • weeks '+','.join(map(str,sorted(z.week.unique())))
        st.session_state.setdefault('history',[]).extend([('user',q),('assistant',ans)])
        st.rerun()
    st.stop()
for col,(k,v) in zip(st.columns(6),summary(x).items()):
    col.metric(k,f'{v:,}' if k=='Orders' else f'{v:,.2f}%' if '%' in k else f'₹{v:,.0f}' if k=='GMV' else f'₹{v:,.2f}')
st.caption('Repeat = buyers with 2+ orders within selection / buyers in selection. Store costs follow each order’s share of the original store-night. Use the experiment tab for causal comparisons.')
st.subheader('Where does the margin change?')
a,b=st.columns(2)
a.bar_chart(table(x,'city')['CM/order'],color='#12796c',y_label='₹ per order')
b.line_chart(table(x,'week')['Orders'],color='#4262bb',y_label='Delivered orders')
st.dataframe(table(x,'band'))
city=st.selectbox('Drill into a city',sorted(x.city.unique()))
y=x[x.city==city];st.dataframe(table(y,'store_id'))
store=st.selectbox('Inspect a store by hour',sorted(y.store_id.unique()))
st.dataframe(table(y[y.store_id==store],'hour'))
