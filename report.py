from pathlib import Path
import pandas as pd
doc="""<meta charset=utf-8><style>@page{size:A4;margin:16mm}body{font:13.3px/1.34 'DejaVu Sans';color:#172c43}section{break-before:page}section:first-of-type{break-before:auto}header{font:bold 12px 'DejaVu Sans';letter-spacing:1.3px;color:#087862;border-bottom:2px solid;padding-bottom:10px}h1{font-size:30px;line-height:1.15;letter-spacing:-1px}h2{font-size:18px;margin:15px 0 4px;color:#086b61}p{margin:6px 0 12px}article{background:#e8f6ef;padding:16px;margin:14px 0;font-weight:bold}table{border-collapse:collapse;width:100%;font-size:12px;font-variant-numeric:tabular-nums}th,td{text-align:right;padding:5px 4px;border-bottom:1px solid #c6d6df}th{background:#17364c;color:white}td:first-child,th:first-child{text-align:left}code{font:12px/1.4 'DejaVu Sans Mono';display:block;background:#eff4f7;padding:9px;overflow-wrap:anywhere}.ans{color:#006a58;font-weight:bold;font-size:14px}small{font-size:12px}</style>"""
def page(name,title):
 global doc
 doc+=f'<section><header>ZIPPTO &nbsp; / &nbsp; NIGHT OWL &nbsp; &nbsp; • &nbsp; &nbsp; {name}</header><h1>{title}</h1>'
def table(t):
 return t.to_html(index=False,border=0,float_format=lambda x:f'{x:,.2f}')
def read(k):return pd.read_csv('results/'+k+'.csv')
page('CFO MEMO &nbsp; / &nbsp; 28 SEP – 22 NOV 2026','Restore the ₹25 fee and test a smaller night network')
doc+="""<p>Laxman Ram &nbsp; · &nbsp; Data Analyst (Gen AI) &nbsp; · &nbsp; 8 weeks after launch</p>
<article>Keep Bengaluru open at the paid rate. Give Mumbai a short paid trial. In Gurugram and Hyderabad, test fewer staffed sites before committing to another eight weeks.</article>
<h2>1 &nbsp; Store costs turn a positive order into a loss</h2>
<p>29,343 night deliveries earned ₹48.71 each before staffing. Each absorbed ₹70.23 of store cost, leaving a loss of ₹21.52 per order or ₹6.32 lakh overall. At the observed mix, a store needs about 47.2 orders per night to break even. It averaged 32.7.</p>
<h2>2 &nbsp; The waiver buys volume at a cost</h2>
<p>Free delivery lifted orders per assigned user by 14.85%, yet reduced night contribution per assigned user by ₹12.48 (95% interval −₹14.16 to −₹10.80). Week eight showed no detectable lift (95% interval −6.32 to +6.27 orders per 1,000 users).</p>
<h2>3 &nbsp; Only Bengaluru clearly covers costs at the paid rate</h2>"""
t=read('cities');g=read('scenario').query("policy=='control'").set_index('city')
doc+=table(pd.DataFrame({'City':t.city,'Orders/night/store':t.actual_per_store_night,'CM/order ₹':t.cm,'All paid ₹':[f'{g.loc[i,"estimate"]:,.0f}' for i in t.city],'95% range ₹':[f'{g.loc[i,"low"]:,.0f} to {g.loc[i,"high"]:,.0f}' for i in t.city]}))
doc+="""<small>All paid projects eight weeks at control-arm behaviour and current staffing. Ranges reflect user sampling uncertainty only. The first two metrics are observed.</small>
<h2>Decision rule and risks</h2><p>Randomize comparable service areas across weeks between full and reduced coverage. Keep the smaller footprint only if total contribution improves without a material drop in on-time delivery or daytime demand. Confirm staffing costs can actually be removed. Longer routes, spillovers and customer substitution could erase savings.</p>
<p>The experiment varied fees while both groups had night access. It cannot tell us what closing nights would do to retention.</p></section>"""
page('METHODS &nbsp; / &nbsp; 02','How 340,249 rows became 316,981 orders')
doc+="""<p>Source: competition archive v1.1, orders placed 3 August–22 November 2026. Classify by placement in Asia/Kolkata. Night includes midnight and excludes 04:00. Week 1 starts 28 September.</p>"""
doc+=table(pd.DataFrame([['Convert Z timestamps to IST',340249,102224,340249],['Use store city for nine alias forms',340249,102359,340249],['Remove excess order IDs',340249,3702,336547],['Exclude test rows',336547,900,335647],['Remove cancellations',335647,8661,326986],['Attach refunds to parent orders',326986,10005,316981],['Restrict to launch onward for Q2–9, Q12',316981,143255,173726]],columns=['Operation','Before','Affected','After']))
doc+="""<h2>Why row equality fails</h2><p>O0000129 appears at 01:39:24 UTC and 07:09:24 IST. Keeping both would count a single daytime purchase twice. After canonicalization, duplicate payloads agree. Excess IDs comprise 3,477 deliveries, 102 cancellations and 123 refunds. Ignoring the time zone would change 17,710 raw day/night labels.</p>
<p>Strip the final -R on refund IDs after deduplication. All 10,005 match a delivery. Subtract the positive refund amount for net GMV and assign it to the original order’s city and time. Store, rider and customer cities agree on retained deliveries.</p>
<h2>Contribution per delivery · ₹</h2>"""
doc+=table(pd.DataFrame([['Night',475.08,10.84,11.58,113.71,58,7,70.23,-21.52],['Day',575.30,11.73,15,138.99,34.81,7,0,97.17]],columns=['Band','GMV','Discount','Fee','Revenue','Rider','Pack','Store','CM']))
doc+="""<p>Revenue = 0.22 × (GMV − discount) + fee, per cost_sheet.json. Hourly rider prices use IST. Cross 16 enabled stores with 56 nights, then left join volume. All 896 had orders. Charge ₹20,60,800 once, allocating each ₹2,300 over the store-night’s orders. The SQL total retains empty nights even if no order absorbs their cost.</p>
<p>Refunds are excluded from the specified revenue formula. If they also reduce the goods margin base, night CM becomes −₹24.36 and day CM ₹94.88. The decision holds.</p>
<h2>AI review record</h2><p>AI assisted with code, SQL and interpretation. An initial exact-row duplicate check found only 1,133 copies, missing 2,569 further duplicate IDs. The corrected check compares normalized fields before keeping one ID. A separate DuckDB implementation reproduced all 12 outputs from the source CSVs.</p></section>"""
page('EXPERIMENT &nbsp; / &nbsp; 03','The initial order lift fades')
doc+="""<p>21,098 users received free delivery and 20,902 were assigned ₹25. All were assigned on launch day. The 50:50 split check gives p=.339, city mix p=.492 and prior order counts p=.826. No imbalance detected on these checks. Observed night fees match assignment.</p>"""
e=read('experiment');v=e.iloc[1:8].copy();v.metric=['Conversion (%)','Orders/user','AOV ₹','Night CM/user ₹','Day orders/user','Day CM/user ₹','All CM/user ₹'];v.iloc[0,1:6]*=100
v['p']=v.p.map(lambda x:'<.001' if x<.001 else f'{x:.3f}')
doc+=v.to_html(index=False,border=0,float_format=lambda x:f'{x:.3f}')
doc+="""<p>Differences are free minus control. Conversion means at least one night purchase. Its difference is in percentage points. Include all assigned users, entering zero for no activity. Fixed staffing is shared and unchanged by assignment, so experiment CM uses contribution before store costs.</p>
<p>Two-sided normal tests use the sum of arm-specific user-level mean variances. Low and high are pointwise 95% bounds. For AOV use total GMV / orders and estimate variance from each user’s (GMV − AOV × orders) / mean orders. The basket mix may change. Secondary outcomes are exploratory.</p>
<h2>Weekly orders per assigned user</h2>"""
weekly=e.iloc[8:16].set_index('metric')[['free','control','delta']].T.reset_index()
doc+=weekly.to_html(index=False,border=0,float_format=lambda x:f'{x:.4f}')
doc+="""<p>The weekly lift fell by 0.0222 orders/user from weeks 1–2 to 7–8 (95% CI −0.0279 to −0.0165, p&lt;.001). Compare each user’s late minus early average across arms. This is consistent with novelty. It does not establish why demand changed.</p>
<h2>Does daytime demand compensate?</h2><p>Night buyers placed 3.439 daytime orders versus 3.437 for others. This comparison is self-selected. The randomized daytime difference was +0.033 orders/user with an interval spanning zero. Across all hours the estimated contribution difference was −₹7.47 per user.</p>
</section>"""
page('ECONOMICS &nbsp; / &nbsp; 04','Where the night shift falls short')
t=read('bridge');t=t[['city','period','orders','gmv','discount','delivery_fee','revenue','rider','packaging','fixed','cm']];t.columns=['City','IST','N','GMV','Disc.','Fee','Rev.','Ride','Pack','Store','CM']
doc+='<p>All monetary figures are rupees per delivery. Missing bands had no delivered orders. The cost sheet changes rider prices at 04:00, 06:00 and 22:00 IST.</p>'+table(t)
doc+='<h2>Testing the ₹25 policy</h2><p>Multiply the city’s control-arm mean night contribution per assigned user by its total assigned population and deduct ₹5,15,200 for 224 store-nights. For the interval, multiply the control mean’s standard error by 1.96 and the same population. This assumes no capacity response or spillovers. City results are exploratory.</p>'
doc+='<h2>Four-week outlook under unchanged fees</h2><p>Forecast 3,538 night orders per week, 14,152 in total. At origins 4–7, compare up to four following weeks, weighting origins equally. Last-week forecasts averaged 27.4 absolute errors in orders per city-week versus 32.0 for a four-week mean and 40.6 for an expanding mean. Only one full four-week test was possible.</p><h2>Night orders by city · forecast for 23 Nov – 20 Dec</h2>'+table(read('forecast'))+'<p>Re-estimate demand after a pricing change. Neither fee arm measures the effect of opening the service itself.</p></section>'
lines=Path('results/answers.md').read_text(encoding="utf8").splitlines()[4:]
names=['Delivered orders · 16 weeks','Net GMV by city · ₹, descending','Night share · %','Gross AOV · ₹','On-time deliveries · %','Contribution per order · ₹','Lowest night contribution per order · ₹','Night customers ordering twice or more · %','Refunded GMV / GMV · %','Excess rows removed','Raw UTC timestamps','Night orders per assigned user and relative lift']
for i,line in enumerate(lines):
 if i in (0,6):page('SQL AUDIT &nbsp; / &nbsp; 0'+str(5+i//6),'Answers '+('1–6' if i==0 else '7–12'))
 _,num,ans,q,_=line.split('|')
 doc+=f'<h2>{num} &nbsp; {names[i]}</h2><p class=ans>{ans}</p><code>{q.strip().strip(chr(96))}</code>'
 if i in (5,11):doc+='</section>'
from weasyprint import HTML
HTML(string=doc).write_pdf('Zippto-Decision-Report.pdf')
