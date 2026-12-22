const $=id=>document.getElementById(id),num=(n,k=0)=>n.toLocaleString('en-IN',{minimumFractionDigits:k,maximumFractionDigits:k}),rs=(n,k=2)=>(n<-.5*10**-k?'−':'')+'₹'+num(Math.abs(n),k),pct=n=>num(n,2)+'%',tone=n=>n<0?'bad':'good',C=['Bengaluru','Mumbai','Gurugram','Hyderabad'],T='#674cdb',B='#008d80',R='#e16b50',dates=['28 Sep','5 Oct','12 Oct','19 Oct','26 Oct','2 Nov','9 Nov','16 Nov'],names=['Overview','Unit economics','Fee experiment','Simulator','Forecast','Ask the data','Data audit'],paths=['M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z','M4 20v-6M11 20V4M18 20V9','M8 3h8M10 3v7L3 21h18L14 10V3M7 15h10','M3 7h7m4 0h7M3 17h12m4 0h2M10 4v6h4V4zM15 14v6h4v-6z','M2 18l7-7 4 4 8-10M14 5h7v7','M3 4h18v14H9l-6 4zM7 9h10M7 13h5','M5 3h14v18H5zM8 12l3 3 5-6']
let A=[],night=[],tab=0,F=['All cities','Night · 00–04','All weeks','Both groups'],store='',chartMode='Orders',questions=[],city=C[0],mode=1
const opts=[['All cities',...C],['All hours','Night · 00–04','Day · 04–24','04–06','06–22','22–24'],['All weeks',...dates.map((d,i)=>'W'+(i+1)+' · '+d)],['Both groups','Control group','Waiver group']]
function sel(label,list,val,action){return '<label>'+label+'<select onchange="'+action+'">'+list.map(t=>'<option '+(val===t?'selected':'')+'>'+t+'</option>').join('')+'</select></label>'}
const tile=(title,v,note,cl='',col='')=>'<div class="tile '+cl+'"><span>'+title+'</span><b class="'+col+'">'+v+'</b><small>'+note+'</small></div>',panel=(title,desc,body)=>'<section class=panel><h2>'+title+'</h2><p class=sub>'+desc+'</p>'+body+'</section>',note=s=>'<div class=note>'+s+'</div>',pair=(a,b)=>'<div class=pair>'+a+b+'</div>',table=(headers,rows)=>'<div class=scroll><table><thead><tr>'+headers.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>',legend=items=>'<div class=legend>'+items.map(([k,c])=>'<span><i class=dot style="background:'+c+'"></i>'+k+'</span>').join('')+'</div>'
function stat(rows){
 let g=0,m=0,o=0,r=0,v=0,rep=0,users=new Map()
 for(const a of rows){g+=a.g;m+=a.m;o+=a.o;r+=a.r;v+=a.v;let n=users.get(a.u)||0;if(n===1)rep++;users.set(a.u,n+1)}
 let n=rows.length
 return {n,g,m,v,r,avg:g/n,cm:m/n,on:o*100/n,repeat:100*rep/users.size,buyers:users.size,refund:100*r/g}
}
function group(rows,key){let map=new Map;for(let a of rows){let k=a[key];if(!map.has(k))map.set(k,[]);map.get(k).push(a)}return [...map].sort(([a],[b])=>typeof a=='number'?a-b:a.localeCompare(b)).map(([k,t])=>[k,stat(t)])}
function bars(rows,fmt=rs){
 let max=Math.max(...rows.map(x=>Math.abs(x[1])),.001),mixed=rows.some(x=>x[1]<0)&&rows.some(x=>x[1]>0),zero=mixed?50:rows.some(x=>x[1]<0)?100:0
 return '<div class=bars>'+rows.map(([name,v])=>{let w=Math.abs(v)/max*(mixed?50:100);return '<div class=bar><span>'+name+'</span><div class=rail><i style="background:'+(v<0?R:T)+';left:'+(v<0?zero-w:zero)+'%;width:'+w+'%"></i></div><b class='+tone(v)+'>'+fmt(v)+'</b></div>'}).join('')+'</div>'
}
function chart(labels,series,fmt=num){
 const vals=series.flatMap(x=>x[2]),min=Math.min(0,...vals),max=Math.max(...vals,0),lo=min<0?min*1.15:0,hi=max*1.12||1,x=i=>63+i*477/Math.max(1,labels.length-1),y=v=>192-168*(v-lo)/(hi-lo)
 let s='<svg viewBox="0 0 565 228" class=plot role=img aria-label="Trend by week">'
 for(let j=0;j<5;j++){let val=lo+(hi-lo)*j/4;s+='<path d="M60 '+y(val)+'H550" stroke="#e4eaf0" stroke-dasharray="4 4"/><text text-anchor="end" x="53" y="'+(y(val)+4)+'">'+fmt(val)+'</text>'}
 s+='<path d="M60 '+y(0)+'H550" stroke="#abbac9"/>'
 labels.forEach((l,i)=>s+='<text x="'+x(i)+'" y="218" text-anchor="middle">'+l+'</text>')
 for(let [name,c,data] of series){
 let line=data.map((v,i)=>v===null?'':x(i)+','+y(v)).join(' ')
 s+='<polyline points="'+line+'" fill="none" stroke="'+c+'" stroke-linejoin="round" stroke-width="3"/>'
 data.forEach((v,i)=>v!==null&&(s+='<circle cx="'+x(i)+'" cy="'+y(v)+'" r="4.5" fill="'+c+'" stroke="white" stroke-width="2" data-tip="'+labels[i]+' · '+name+' · '+fmt(v)+'"/>'))
 }
 return legend(series)+s+'</svg>'
}
document.addEventListener('pointermove',e=>{let t=e.target.dataset.tip;let el=$('tip');el.style.display=t?'block':'none';if(t){el.innerText=t;el.style.left=Math.max(0,Math.min(innerWidth-el.offsetWidth-6,e.clientX+10))+'px';el.style.top=(e.clientY-45)+'px'}})
function go(i){tab=i;render();window.scrollTo(0,0)}
function render(){
 $('nav').innerHTML=names.map((n,i)=>(i==0?'<div class=label>Analysis</div>':i==3?'<div class=label>Planning</div>':i==6?'<div class=label>Evidence</div>':'')+'<button class="'+(tab===i?'on':'')+'" onclick="go('+i+')"><svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" fill="none"><path d="'+paths[i]+'"/></svg>'+n+'</button>').join('')
 $('main').innerHTML='<div class=top><div><h1>'+['Delivery overview','Unit economics','Free delivery experiment','Night shift simulator','Night demand forecast','Ask the data','Data quality & SQL'][tab]+'</h1><p>28 Sep – 22 Nov 2026 &nbsp; · &nbsp; 8 weeks since launch &nbsp; · &nbsp; IST</p></div><div class=tools><a href="Zippto-Decision-Report.pdf" download>↓ CFO report</a><button class=solid onclick="go('+(tab===3?0:3)+')">'+(tab===3?'Back to overview':'Open simulator →')+'</button></div></div><div id=body></div>'
 ;[overview,economics,experimentView,sim,forecast,ask,audit][tab]()
}
function filtered(){
 let [c,b,w,a]=F.map((v,i)=>opts[i].indexOf(v))
 return A.filter(t=>(!c||t.c===C[c-1])&&[true,t.h<4,t.h>=4,t.h>=4&&t.h<6,t.h>=6&&t.h<22,t.h>=22][b]&&(!w||w===t.w)&&(!a||t.a===a-1))
}

const metrics=['Orders','GMV','AOV','CM / order','Repeat','On time'],keys=['n','g','avg','cm','repeat','on'],formats=[v=>num(v),v=>rs(v,0),v=>rs(v),v=>rs(v),pct,pct],cells=t=>keys.map((k,i)=>formats[i](t[k]))
let compare='Total',rankKey='cm',snapshots=[],metric=3
const hues=['#6048d7','#2077cb','#b76c12','#dd526c','#078c81','#8a56da']
const ink=v=>v<0?'#d44963':'#007f72'
const segment=(list,chosen,callback)=>'<div class=seg>'+list.map((v,i)=>'<button aria-pressed="'+(v===chosen)+'" class="'+(v===chosen?'active':'')+'" onclick="'+callback+'('+i+')">'+v+'</button>').join('')+'</div>'
function setBand(i){F[1]=opts[1][[1,2,0][i]];store='';overview()}
function setComparison(i){compare=['Total','By group','By city'][i];overview()}
function chooseCity(i){F[0]=i<0||F[0]===C[i]?'All cities':C[i];store='';overview()}
function chooseWeek(i){F[2]=F[2]===opts[2][i]?opts[2][0]:opts[2][i];store='';overview()}
function reset(){F=['All cities',opts[1][1],'All weeks','Both groups'];compare='Total';store='';metric=3;overview()}
function selectMetric(i){metric=i;overview()}
function customFilter(i,title){return '<label><select aria-label="'+title+'" class="'+(F[i]!==opts[i][0]?'activefilter':'')+'" onchange="F['+i+']=this.value;store=\'\';overview()">'+opts[i].map((s,j)=>'<option value="'+s+'" '+(F[i]===s?'selected':'')+'>'+(i===3&&j===0?'Both groups':s)+'</option>').join('')+'</select></label>'}
function skyline(){
 let towers=''
 for(let i=0;i<22;i++){
 let x=i*22,h=22+((i*37)%68),y=154-h
 towers+='<path fill="'+(i%2?'#352c79':'#29235f')+'" d="M'+x+' 155V'+y+'h21V155Z"/>'
 for(let j=0;j<h-9;j+=11)for(let k=0;k<2;k++)if((i+j+k)%3)towers+='<rect x="'+(x+5+k*8)+'" y="'+(y+6+j)+'" width="4" height="5" fill="'+((i+j+k)%4?'#9789f1':'#ffe7af')+'" opacity=".7"/>'
 }
 return '<svg class=sky viewBox="0 0 485 155" aria-hidden="true"><defs><linearGradient id="fade"><stop stop-color="white" stop-opacity="0"/><stop offset=".45" stop-color="white"/></linearGradient><mask id="f"><rect width="485" height="155" fill="url(#fade)"/></mask></defs><g mask="url(#f)">'+Array.from({length:35},(_,i)=>'<circle cx="'+(i*71%485)+'" cy="'+(i*43%92)+'" r="'+(i%3?1:1.65)+'" fill="#fff" opacity=".72"/>').join('')+'<path fill="#fff1c6" d="M352 12a29 29 0 1 0 33 37 30 30 0 0 1-33-37"/><path fill="#5042a1" d="M0 155V97L108 48 171 96 267 60 331 100 440 73 485 99V155Z"/>'+towers+'<path d="M0 151H485" stroke="#21194f" stroke-width="8"/><g transform="translate(257 92)"><g stroke="#151334" stroke-width="6" fill="#c2b6fb"><circle cx="11" cy="44" r="10"/><circle cx="66" cy="44" r="10"/></g><path fill="#ffbf65" d="M-4 38q3-19 25-16l16 13h13l6-19h8l7 20-16 7H25Z"/><path fill="#1a153e" d="M5 19h36v6H5zM55 14h17v5H55z"/><path stroke="#1b1742" stroke-width="7" fill="none" d="M27 20l18 5-2 11h9"/><path fill="#72e0c5" d="M21 16L32 0l8 3-1 17H21Z"/><path d="M35 5l12 10h12" fill="none" stroke="#72e0c5" stroke-width="5"/><circle fill="#ffc18c" cx="38" cy="-6" r="7"/><path fill="#181636" d="M28-5q1-16 19-6l2 4H28Z"/><rect x="-6" y="0" width="24" height="19" rx="3" fill="#efeaff"/><path d="M0 6h10L2 13h10" stroke="#6850d8" stroke-width="2" fill="none"/></g></g></svg>'
}
function spark(v,i){
 let lo=Math.min(...v),hi=Math.max(...v),color=hues[i],p=v.map((z,k)=>(k*100/Math.max(v.length-1,1))+','+(26-22*(z-lo)/(hi-lo||1))).join(' ')
 return '<svg class=spark viewBox="0 0 100 32" preserveAspectRatio="none"><defs><linearGradient id="s'+i+'" x2="0" y2="1"><stop stop-color="'+color+'" stop-opacity=".23"/><stop offset="1" stop-color="'+color+'" stop-opacity="0"/></linearGradient></defs><polygon points="0,32 '+p+' 100,32" fill="url(#s'+i+')"/><polyline points="'+p+'" stroke="'+color+'" stroke-width="2" vector-effect="non-scaling-stroke" fill="none"/></svg>'
}
function graph(series){
 const vals=series.flatMap(s=>s.val).filter(v=>v!=null),high=Math.max(...vals),low=Math.min(...vals),pad=(high-low)*.17||1,lo=low-pad,hi=high+pad,X=i=>80+i*83,Y=v=>22+(hi-v)*196/(hi-lo),fmt=v=>metric===1?'₹'+num(v/1e5,1)+'L':formats[metric](v)
 let h='<svg class=trend viewBox="0 0 700 260" role="group" aria-label="Select a week to filter orders">'
 for(let j=0;j<5;j++){let v=lo+(hi-lo)*j/4;h+='<path stroke="#e3e4ef" stroke-dasharray="4 4" d="M75 '+Y(v)+'H680"/><text x="69" y="'+(Y(v)+4)+'" text-anchor="end">'+fmt(v)+'</text>'}
 if(lo<0&&hi>0)h+='<path stroke="#9489b3" d="M75 '+Y(0)+'H680"/>'
 series.forEach(({val,color},i)=>{
 let p=val.map((v,k)=>v==null?'':X(k)+','+Y(v)).join(' ')
 if(series.length===1)h+='<defs><linearGradient id="area" x2="0" y2="1"><stop stop-color="'+color+'" stop-opacity=".22"/><stop offset="1" stop-color="'+color+'" stop-opacity=".01"/></linearGradient></defs><polygon points="80,220 '+p+' 661,220" fill="url(#area)"/>'
 h+='<polyline points="'+p+'" stroke="'+color+'" stroke-width="3" stroke-linejoin="round" fill="none"/>'+val.map((v,k)=>v==null?'':'<circle cx="'+X(k)+'" cy="'+Y(v)+'" r="5" stroke="white" stroke-width="2" fill="'+color+'"/>').join('')
 })
 dates.forEach((date,i)=>{
 let txt=date+' • W'+(i+1)+'&#10;'+series.map(s=>s.name+'  '+(s.val[i]==null?'—':formats[metric](s.val[i]))).join('&#10;'),on=F[2]===opts[2][i+1]
 h+='<text text-anchor="middle" x="'+X(i)+'" y="246">'+date+'</text><rect role="button" tabindex="0" aria-label="'+txt+'" data-tip="'+txt+'" class="hit" x="'+(X(i)-35)+'" y="8" height="245" width="70" rx="7" style="'+(on?'fill:#6246df18;stroke:#9682eb':'')+'" onclick="chooseWeek('+(i+1)+')" onkeydown="if(event.key===\'Enter\')this.onclick()"/>'
 })
 return h+'</svg>'+legend(series.map(s=>[s.name,s.color]))
}
function overview(){
 $('tip').style.display='none'
 let [ci,bi,wi,ai]=F.map((s,i)=>opts[i].indexOf(s)),all=A.filter(t=>[true,t.h<4,t.h>=4,t.h>=4&&t.h<6,t.h>=6&&t.h<22,t.h>=22][bi]),pool=all.filter(t=>!ai||t.a===ai-1),scope=pool.filter(t=>!ci||t.c===F[0]),rows=scope.filter(t=>!wi||t.w===wi),t=stat(rows)
 let controls='<div class=filters>'+segment(['Night','Day','All hours'],['All hours','Night','Day'][bi], 'setBand')+customFilter(0,'City')+customFilter(1,'Hour band in IST')+customFilter(2,'Week starting')+customFilter(3,'Experiment group')+'<button onclick="reset()">↻ Reset</button></div>'
 if(!t.n){$('body').innerHTML=controls+note('No delivered orders in this selection. Try another hour band.');return}
 let wg=group(scope,'w'),cg=group(pool.filter(t=>!wi||t.w===wi),'c').sort((a,b)=>b[1].cm-a[1].cm)
 let desc=t.cm<0?'lose':'earn',title=(ci?F[0]+' · ':'')+(bi===1?'Night orders':bi===2?'Day orders':'Orders')+' '+desc+' '+rs(Math.abs(t.cm))+' each'
 let html='<div class=banner>'+skyline()+'<div class=copy><div class=eyebrow>'+F[2]+' &nbsp; / &nbsp; '+F[3]+'</div><h2>'+title+'</h2><p>'+rs(t.v/t.n)+' before store costs &nbsp; − &nbsp; '+rs((t.v-t.m)/t.n)+' store cost &nbsp; = &nbsp; '+rs(t.cm)+' contribution per delivery</p></div></div>'+controls
 html+='<div class=tiles>'+cells(t).map((v,i)=>'<button aria-pressed="'+(metric===i)+'" onclick="selectMetric('+i+')" class="tile '+(metric===i?'pick':'')+'" style="--color:'+hues[i]+'"><i class=mark></i><span>'+metrics[i]+'</span><b class="'+(i===3&&t.cm<0?'bad':'')+'">'+(i===1&&t.g>1e5?'₹'+num(t.g/1e5,2)+'L':v)+'</b><small>'+[num(t.buyers)+' buyers','Before refunds','Gross basket',rs(t.m,0)+' total','2+ orders','Within promise'][i]+'</small>'+spark(wg.map(r=>r[1][keys[i]]),i)+'</button>').join('')+'</div>'
 let series=(compare==='Total'?[[metrics[metric],scope,hues[metric]]]:compare==='By group'?['Control','Waiver'].map((l,i)=>[l,all.filter(z=>(!ci||z.c===F[0])&&z.a===i),[hues[0],hues[4]][i]]):C.map((c,i)=>[c,pool.filter(z=>z.c===c),[hues[0],hues[4],hues[3],hues[2]][i]])).map(([name,arr,color])=>{let vals=Object.fromEntries(group(arr,'w'));return {name,color,val:dates.map((_,i)=>vals[i+1]?.[keys[metric]])}})
 let left='<div class=panel><div class=row><h2>'+metrics[metric]+' by week</h2>'+segment(['Total','By group','By city'],compare,'setComparison')+'</div><p class=sub>Select a KPI or week. '+(compare==='By city'?'All cities shown.':compare==='By group'?'Both groups shown.':'Trend and sparklines show all eight weeks.')+'</p>'+graph(series)+'</div>'
 let right=panel('Contribution per order','Select a city to filter the overview. All cities shown.',cg.map(([c,v])=>'<button class="cityrow '+(c===F[0]?'chosen':'')+'" onclick="chooseCity('+C.indexOf(c)+')"><div class=row><b>'+c+'</b><span class=sub>'+num(v.n)+' orders</span><b style="color:'+ink(v.cm)+'">'+rs(v.cm)+'</b></div><div class=rail><i style="background:'+ink(v.cm)+';width:'+Math.abs(v.cm)*100/Math.max(...cg.map(r=>Math.abs(r[1].cm)),.01)+'%"></i></div></button>').join('')+'<div class="row gap"><small>Bars show absolute size</small><button class=tiny onclick="city=F[0]===opts[0][0]?C[0]:F[0];mode=1;go(3)">Test ₹25 pricing →</button></div>')
 html+='<div class=pair>'+left+right+'</div>'
 let matrix=C.map(c=>Object.fromEntries(group(pool.filter(x=>x.c===c),'w'))),m=keys[metric],values=matrix.flatMap(r=>Object.values(r).map(v=>v[m])),min=Math.min(...values),max=Math.max(...values)
 html+=panel('City × week  ·  '+metrics[metric],'Choose a cell to investigate its stores. The matrix keeps all cities and weeks visible for comparison.','<div class=scroll><div class=heat><b>City</b>'+dates.map(d=>'<small>'+d+'</small>').join('')+matrix.map((r,i)=>'<b>'+C[i]+'</b>'+dates.map((_,j)=>{let v=r[j+1]?.[m];if(v==null)return '<span>—</span>';let amp=metric===3?Math.abs(v)/Math.max(Math.abs(min),Math.abs(max),.01):(v-min)/(max-min||1),color=metric===3?v<0?'209,60,86':'0,130,114':'92,65,206';return '<button style="background:rgba('+color+','+(.08+.86*amp)+');color:'+(amp>.65?'white':'#191832')+';'+(F[0]===C[i]&&wi===j+1?'outline:2px solid #201946;outline-offset:1px':'')+'" onclick="investigate('+i+','+(j+1)+')">'+(metric===1?'₹'+num(v/1e5,2)+'L':formats[metric](v))+'</button>'}).join('')).join('')+'</div></div>')
 $('body').innerHTML=html+'<div id=stores></div>'
 stores()
}
function investigate(i,w){F[0]=C[i];F[2]=opts[2][w];store='';overview();$('stores').scrollIntoView({behavior:'smooth',block:'start'})}
function stores(){
 let rows=detail()
 $('stores').innerHTML=panel(store?store+' · hourly breakdown':'Store performance',F.join(' · '),'<div class="row gap"><small>'+(store?'Hour of order placement, IST':'Select a store to explore its hours.')+'</small><div class=tools>'+(store?'<button onclick="store=\'\';stores()">← All stores</button>':'')+'<button onclick="exportRows()">↓ Export CSV</button></div></div>'+table([store?'Hour':'Store',...metrics,'Refund %'],rows.map(([s,t])=>[store?String(s).padStart(2,'0')+':00':'<button class=tiny onclick="store=\''+s+'\';stores()">'+s+' ↗</button>',...cells(t),pct(t.refund)]))+note('Repeat = customers with 2+ orders in each selection ÷ customers in that selection. Store costs retain their original allocation. Use Fee experiment for comparisons per assigned user.'))
}
let current
function scenarioExtras(sites,d,f,r,p,b,n,margin,cost,total,vol,actual){
 current={city,mode,sites,d,f,r,p,b,total,n,actual:actual.m}
 const threshold=margin>0?cost/margin:null,req=threshold?100*(threshold/vol-1):Infinity
 const max=Math.max(n,threshold||0)*1.18
 return '<div class="panel"><div class=row><h2>Break-even test</h2><button class=pin onclick="saveScenario()">＋ Save scenario</button></div><div class=range><i style="width:'+n*100/max+'%;background:'+ink(total)+'"></i>'+(threshold?'<strong style="left:'+threshold*100/max+'%"></strong>':'')+'</div><div class=row><small>'+num(n)+' projected orders</small><small>'+(threshold?num(Math.ceil(threshold))+' needed':'No break-even volume')+'</small></div><p class=detail>'+(threshold?(total>=0?'Volume could fall '+pct(100*(1-threshold/n))+' before the city starts losing money.':'The city needs '+num(Math.ceil(threshold-n))+' more orders at this contribution rate.'):'Each new delivery loses money before store costs.')+'</p><div class=tools>'+[-20,-10,0,10,20].map(z=>'<button class="'+(z===d?'jump':'')+'" onclick="$(\'i1\').value='+z+';$(\'controls\').oninput()">'+(z>0?'+':'')+z+'%</button>').join('')+'</div><p class=sub>Change demand relative to the selected baseline.</p></div>'
}
function saveScenario(){snapshots.unshift({...current});snapshots=snapshots.slice(0,5);drawSaved();$('saved').scrollIntoView({behavior:'smooth',block:'center'})}
function drawSaved(){
 $('saved').innerHTML=snapshots.length?panel('Saved scenarios','Last five in this session. Restore a row to change its assumptions.',table(['City','Baseline','Stores','Demand','Fee','Rider','Pack','Basket Δ','CM','vs actual',''],snapshots.map((s,i)=>[s.city,['Mix','₹25','Free'][s.mode],s.sites,s.d+'%',rs(s.f),rs(s.r,0),rs(s.p,0),rs(s.b,0),rs(s.total,0),rs(s.total-s.actual,0),'<button class=tiny onclick="restore('+i+')">Restore</button><button class=tiny onclick="snapshots.splice('+i+',1);drawSaved()">Remove</button>']))):''
}
function restore(i){let s=snapshots[i];city=s.city;mode=s.mode;sim();[s.sites,s.d,s.f,s.r,s.p,s.b].forEach((x,j)=>$('i'+j).value=x);$('controls').oninput();window.scrollTo(0,0)}
function experimentView(){
 experiment()
 $('body').insertAdjacentHTML('afterbegin','<div class=panel><div class=row><h2>Inspect a week</h2>'+segment(dates.map((_,i)=>'W'+(i+1)),'W8','inspectWeek')+'</div><div id=weekResult></div></div>');inspectWeek(7)
}
function inspectWeek(i){
 let r=D.e[i+8];$('weekResult').innerHTML=note('<b>Week of '+dates[i]+' · '+num(1000*r.delta,2)+' extra orders per 1,000 assigned users</b> &nbsp; · &nbsp; 95% interval '+num(1000*r.low,2)+' to '+num(1000*r.high,2)+'. '+(r.low>0?'Positive difference at the pointwise 5% level.':'The interval includes zero. A small effect remains possible.'))
 $('weekResult').previousElementSibling.querySelectorAll('button').forEach((b,k)=>{b.classList.toggle('active',i===k);b.setAttribute('aria-pressed',i===k)})
}
function detail(){return store?group(filtered().filter(t=>t.s===store),'h'):group(filtered(),'s')}
function exportRows(){const scope=[...F,store||'All'];let lines=[['City filter','IST band','Week','Assignment','Store filter',store?'Hour':'Store','Orders','GMV INR','AOV INR','CM per order INR','Repeat %','On time %','Refund %'],...detail().map(([s,t])=>[...scope,s,...keys.map(k=>t[k]),t.refund])];let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF',lines.map(r=>r.join(',')).join('\n')],{type:'text/csv'}));a.download='zippto-breakdown.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
const hero=(h,s)=>'<div class=hero><b>'+h+'</b><p>'+s+'</p></div>'
function economics(){
 let t=stat(night),day=stat(A.filter(z=>z.h>=4)),g=group(night,'c')
 $('body').innerHTML=hero('₹21.52 lost per night order','Night delivery generated ₹48.71 before store costs. Keeping 16 stores open for 56 nights cost ₹20,60,800.')+panel('Night versus day','All cities · full launch period · repeat is calculated within each time band.',table(['Period',...metrics,'Refund rate'],[['Night',...cells(t),pct(t.refund)],['Day',...cells(day),pct(day.refund)]]))+pair(panel('Contribution bridge','Per delivered order · ₹',table(['Component','Night','Day'],[['GMV',475.08,575.30],['Discount',10.84,11.73],['Fee collected',11.58,15],['Net revenue',113.71,138.99],['Rider',58,34.81],['Packaging',7,7],['Store',70.23,0],['Contribution',rs(t.cm),rs(day.cm)]])),panel('Demand required to break even','Orders per enabled store per night',table(['City','Actual','Required'],g.map(([c,v])=>[c,num(v.n/224,1),num(2300*v.n/v.v,1)]))+note('At the current mix, the network needs 47.2 orders per store-night. It averaged 32.7. More volume helps only if unit contribution stays positive.')))+panel('Cost breakdown by city and hour','Revenue = 22% × (GMV − discounts) + fee. Rider rates follow placement time in IST. All values per order except count.',table(['City','IST','Orders','GMV','Discount','Fee','Revenue','Rider','Pack','Store','CM'],D.bridge.map(z=>[z.city,z.period,num(z.orders),...['gmv','discount','delivery_fee','revenue','rider','packaging','fixed','cm'].map(k=>rs(z[k]))])))+note('Refunds reduce net GMV. Including them in the goods margin base would change night CM to −₹24.36. There were no delivered orders from 04:00 to 06:00.')
}
function experiment(){
 let w=D.e.slice(8,16),lab=dates.map((_,i)=>'W'+(i+1))
 $('body').innerHTML=hero('+14.85% orders per assigned user','Free delivery cost ₹12.48 in night contribution per assigned user. By week eight, the frequency difference was indistinguishable from zero.')+pair(panel('Night orders per 1,000 assigned users','21,098 waiver · 20,902 control · includes non-buyers',chart(lab,[['Free',T,w.map(r=>r.free*1000)],['Paid',B,w.map(r=>r.control*1000)]],v=>num(v,1))),panel('Did the lift last?','Extra orders per 1,000 users · 95% intervals',table(['Week','Difference','Low','High'],w.map((r,i)=>[i+1,...['delta','low','high'].map(k=>num(r[k]*1000,2))]))))+note('The weekly effect fell by 22.19 orders per 1,000 from weeks 1–2 to weeks 7–8 (p < 0.001). A smaller effect remains possible. Both groups had night access, so this test cannot measure the effect of opening nights.')+panel('Free minus paid','Conversion changes are percentage points. CM excludes shared staffing. Intervals are pointwise. Secondary outcomes are exploratory.',table(['Metric','Free','Paid','Difference','95% interval','p-value'],D.e.slice(1,8).map((r,i)=>{let f=v=>num(v*(i?1:100),i===1?4:3);return [['Conversion %','Orders / user','AOV ₹','Night CM / user ₹','Day orders / user','Day CM / user ₹','All CM / user ₹'][i],f(r.free),f(r.control),f(r.delta),f(r.low)+' to '+f(r.high),r.p<.001?'&lt;0.001':num(r.p,3)]})))+panel('Randomization checks','Assignment ratio p = 0.339 · city balance p = 0.492 · pre-launch orders p = 0.826',note('No clear imbalance on these checks. Shared riders could still transmit congestion between groups. Night buyers placed 3.439 daytime orders versus 3.437 for other users. That comparison is observational.'))
}
function sim(){
 $('body').innerHTML='<div class=filters>'+sel('City',C,city,'city=this.value;sim()')+sel('Baseline',['Observed mix','Everyone pays ₹25','Free delivery'],['Observed mix','Everyone pays ₹25','Free delivery'][mode],'mode=this.selectedIndex;sim()')+'<button onclick="sim()">Reset assumptions</button></div>'+pair(panel('Operating assumptions','Only ₹0 and ₹25 were tested at night. Choose the baseline above to change measured demand.','<div class=controls id=controls></div>'),'<div id=out></div>')+panel('Full-price projections','Control-arm contribution scaled to all assigned users in each city, less fixed costs. Eight weeks, unchanged capacity.',table(['City','Current','Projected','95% interval','Decision'],C.map((c,i)=>{let r=D.sc.find(z=>z.city===c&&z.policy==='control');return [c,rs(stat(night.filter(z=>z.c===c)).m,0),rs(r.estimate,0),rs(r.low,0)+' to '+rs(r.high,0),['Retain service','Paid trial','Test consolidation','Test consolidation'][i]]})))
 $('out').parentElement.insertAdjacentHTML('afterend','<div id=saved></div>');drawSaved();let rows=night.filter(z=>z.c===city),actual=stat(rows),base=stat(rows.filter(z=>!mode||z.a===mode-1)),fee=mode?mode===1?25:0:25*rows.filter(r=>!r.a).length/rows.length,unit=base.v/base.n,vol=mode?(D.sc.find(r=>r.city===city&&r.policy===(mode===1?'control':'free_delivery')).estimate+515200)/unit:actual.n
 let inputs=[['Night stores',1,4,4,''],['Demand change',-80,80,0,'%'],['Average delivery fee',0,60,fee,'₹'],['Rider cost',0,120,58,'₹'],['Packaging cost',0,25,7,'₹'],['Basket change',-200,200,0,'₹']]
 $('controls').innerHTML=inputs.map(([l,min,max,val],i)=>'<label>'+l+'<output id=o'+i+'></output><input type=range id=i'+i+' min='+min+' max='+max+' step='+(i==2?'any':1)+' value='+val+'></label>').join('')
 function update(){
 let [sites,d,f,r,p,b]=inputs.map(([l,a,z,v,u],i)=>{let x=+$('i'+i).value;$('o'+i).innerText=u==='₹'?rs(x,i===2?2:0):x+u;return x})
 let n=vol*(1+d/100),margin=unit+f-fee+65-r-p+.22*b,cost=sites*56*2300,total=n*margin-cost
 $('out').innerHTML=hero(rs(total,0),city+' · eight-week contribution · '+rs(total-actual.m,0)+' vs actual')+scenarioExtras(sites,d,f,r,p,b,n,margin,cost,total,vol,actual)+panel('Scenario economics','The fee slider changes revenue only. Switch the baseline to change demand using observed behaviour.',table(['Measure','Scenario'],[['Orders',num(n)],['Orders per store-night',num(n/(56*sites),1)],['CM before stores',rs(margin)],['Store costs',rs(cost,0)],['Final CM / order',rs(total/n)],['Break-even orders / store-night',margin>0?num(2300/margin,1):'Unreachable']])+note('Closing a store assumes its full cost is avoidable. Stress-test customer loss and longer routes using demand and rider cost.'))
 }
 $('controls').oninput=update;update()
}
function forecast(){
 let w=group(night,'w').map(x=>x[1].n)
 $('body').innerHTML=hero('14,152 night orders','23 November – 20 December 2026 · unchanged pricing and store footprint')+panel('Weekly demand','Weeks 1–8 observed. Weeks 9–12 repeat the last observed week.',chart([...w,1,1,1,1].map((_,i)=>'W'+(i+1)),[['Observed',T,w],['Forecast',B,[...Array(7).fill(null),...Array(5).fill(w[7])]]],v=>num(v)))+pair(panel('Demand by city','Projected deliveries',table(['City','Weekly','4 weeks'],C.map(c=>[c,num(D.fc[0][c]),num(D.fc[0][c]*4)]))),panel('Rolling backtest','Mean absolute error · orders per city-week',bars([['Last week',27.43],['4-week mean',31.96],['All weeks',40.61]],v=>num(v,2))))+note('Four rolling origins, with one complete four-week holdout. This is a baseline for the existing fee mix. Reforecast after a pricing change.')
}
function ask(){
 $('body').innerHTML=panel('Explore delivery metrics','Keyword search across all eight weeks, independent of Overview. Confirm the interpreted scope below each question. Use one metric and one grouping at a time.', '<form id=qform class=inputrow><input id=q type=text maxlength=160 placeholder="Which city has the lowest night margin?" required><button class=solid>Ask →</button></form><div class=tools>'+['Night margin by city','Paid night orders by week','Day AOV by city','Mumbai night repeat by week','Night refund rate by store'].map(s=>'<button onclick="answer(this.textContent)">'+s+'</button>').join('')+'</div>')+'<div id=history></div>'
 $('qform').onsubmit=e=>{e.preventDefault();answer($('q').value);$('q').value=''};$('history').innerHTML=questions.join('')
}
function answer(q){
 let s=q.toLowerCase().replace(/bangalore|\bblr\b/g,'bengaluru').replace(/bombay/g,'mumbai').replace(/gurgaon/g,'gurugram').replace(/\bhyd\b/g,'hyderabad').replace(/waiver/g,'free').replace(/\bw(\d+)\b/g,'week $1'),c=C.find(k=>s.includes(k.toLowerCase())),w=s.match(/week (\d+)/),g=s.includes('free')?1:/paid|control/.test(s)?0:-1,b=/night/.test(s)?1:/day/.test(s)?2:0
 const unsupported= /\b(why|forecast|predict|versus|vs|median|profit|compare|lift|conversion|cancelled|tax|revenue|cost|discount|subsidy|before|yesterday|today|tomorrow|sunday|monday|tuesday|wednesday|thursday|friday|saturday|weekend|month|delhi|pune|chennai|kolkata)\b/.test(s)||/night/.test(s)&&/day/.test(s)||/paid|control/.test(s)&&/free/.test(s)||C.filter(k=>s.includes(k.toLowerCase())).length>1||/\bweek\s*\d+\s*(?:to|-|and)\s*\d/.test(s)||/\b(per user|per assigned|hour \d|by rider|by date)\b/.test(s)
 let k=[/margin|\bcm\b/,/refund/,/repeat/,/on.time/,/aov|average order/,/net gmv/,/gmv/,/order/].findIndex(x=>x.test(s))
 let t=A.filter(a=>(!c||a.c===c)&&(!w||a.w==+w[1])&&(g<0||a.a===g)&&(!b||(b==1)===(a.h<4)))
 let key=/(by|which) week/.test(s)?'w':/(by|which) store/.test(s)?'s':/(by|which) hour/.test(s)?'h':/(by|which) group/.test(s)?'a':'c'
 let data=group(t,key).map(([i,z])=>[key==='a'?['Control','Waiver'][i]:i,[s.includes('total')?z.m:z.cm,z.refund,z.repeat,z.on,z.avg,z.g-z.r,z.g,z.n][k]])
 data.sort((a,b)=>/lowest|worst|least/.test(s)?a[1]-b[1]:/highest|most|best/.test(s)?b[1]-a[1]:0)
 let result=unsupported?'This question needs a different analysis. Use one supported metric, one time period and one city, or see Fee experiment.':!t.length?'No matching orders.':k<0||/forecast|why|predict|profit|lift|per user|versus|median|before launch|break.even/.test(s)?'Try a suggested question or open Fee experiment for treatment effects.':table([{w:'Week',h:'IST hour',a:'Group',s:'Store',c:'City'}[key],[s.includes('total')?'Total CM':'CM / order','Refund rate','Repeat','On time','AOV','Net GMV','GMV','Orders'][k]],data.map(([name,v])=>[name,k===7?num(v):k>0&&k<4?pct(v):rs(v)]))
 questions.unshift(panel(q.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'),[c||'All cities',['All hours','Night','Day'][b],w?w[0]:'All weeks',['Both groups','Control','Waiver'][g+1],num(t.length)+' orders'].join(' · '),result));$('history').innerHTML=questions.join('')
}
function audit(){
 const qs=['Cleaned delivered orders • 16 weeks','Net GMV by city • ₹','Night order share','Average order value • ₹','On-time rate','Contribution per order • ₹','Lowest night CM per order','Night repeat rate','Refunded GMV share','Duplicate rows removed','Original UTC rows','Orders per assigned user and lift']
 const clean=x=>x.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')

 $('body').innerHTML=hero('316,981 cleaned deliveries','16 weeks · 3 August – 22 November 2026 · 173,726 deliveries since launch')+panel('Reconciliation','UTC conversion and city normalization do not remove rows. Refunds attach to parent orders.',table(['Step','Affected','Remaining'],[['Raw records','—','340,249'],['UTC → IST','102,224','340,249'],['Standardize cities','102,359','340,249'],['Remove excess IDs','3,702','336,547'],['Exclude tests','900','335,647'],['Exclude cancellations','8,661','326,986'],['Attach refunds','10,005','316,981']]))+note('O0000129 appears at 01:39:24 UTC and 07:09:24 IST. Exact-row matching alone misses 2,569 duplicate IDs. Normalized fields agree before deduplication.')+panel('12 business answers','Verified against a second DuckDB implementation. Select a question to inspect the SQLite query.',D.answers.map(([a,q],i)=>'<details style="padding:12px 0;border-bottom:1px solid #eee"><summary>Q'+(i+1)+' &nbsp; '+qs[i]+'</summary><p class=detail>'+clean(a)+'</p><pre style="white-space:pre-wrap;font-size:13px">'+clean(q)+'</pre></details>').join(''))
}
async function init(){
 const stream=new Blob([Uint8Array.from(atob(D.rows),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))
 let v=new Int32Array(await new Response(stream).arrayBuffer())
 for(let i=0;i<v.length;i+=10)A.push({c:D.city[v[i]],s:D.stores[v[i]],w:v[i+1],h:v[i+2],a:v[i+3],u:v[i+4],g:v[i+5]/100,m:v[i+9]/1e4-(v[i+6]?2300/v[i+6]:0),o:v[i+7],r:v[i+8]/100,v:v[i+9]/1e4})
 night=A.filter(t=>t.h<4);render()
}
init().catch(e=>{$('main').textContent='Unable to load the data. Please open in a recent browser.';console.error(e)})
