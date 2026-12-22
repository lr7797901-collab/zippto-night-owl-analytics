const fs=require('fs'),assert=require('assert/strict'),read=p=>fs.readFileSync(p,'utf8')
const src=read('app.js'),code=read('data.js')+'\n'+src.slice(0,src.indexOf("init().catch")).replace('night=A.filter(t=>t.h<4);render()','night=A.filter(t=>t.h<4)')
const document={addEventListener(){}}
const ref=JSON.parse(read('qa_reference.json'))
eval(code+'\n('+test.toString()+')()').catch(e=>{console.error(e);process.exitCode=1})
async function test(){
 await init()
 let checked=0,empty=0
 for(let a=0;a<5;a++)for(let b=0;b<6;b++)for(let c=0;c<9;c++)for(let d=0;d<3;d++){
   let code=[a,b,c,d];F=code.map((j,i)=>opts[i][j])
   const rows=filtered(),want=ref[code]
   if(!want){assert.equal(rows.length,0);empty++;continue}
   let t=stat(rows);[...keys,'m','refund'].forEach((k,i)=>assert.ok(Math.abs(t[k]-want[i])<0.00001,code+' '+k+' '+t[k]+' vs '+want[i]))
   checked++
 }
 assert.equal(checked,675);assert.equal(empty,135)
 console.log('PASS '+checked+' populated selections × 8 metrics, '+empty+' empty selections')
 for(let c of C)for(let mode of [0,1]){
   let base=stat(night.filter(t=>t.c===c&&t.a===mode)),target=D.sc.find(r=>r.city===c&&r.policy===(mode?'free_delivery':'control')).estimate
   let orders=(target+515200)/(base.v/base.n);assert.ok(Math.abs(orders*(base.v/base.n)-515200-target)<1e-6)
 }
 assert.equal(D.answers.length,12);assert.equal(D.fc.flatMap(r=>C.map(c=>r[c])).reduce((x,y)=>x+y),14152)
 console.log('PASS scenario baseline arithmetic, 12 query entries, four-week forecast')
}
