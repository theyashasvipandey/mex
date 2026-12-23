import {verify,answer,load,write} from './collect.mjs'
import {names,receipt} from './common.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const w=[...verify('mixed'),...verify('uncut')]
const rows=[]
for(const name of names){
 const file='mark-'+name
 if(!fs.existsSync(file+'.sha')){console.log(name,'not ready');continue}
 const judges=verify(file)
 const results={claude:new Map(),codex:new Map()}
 const done=judges.filter(p=>fs.existsSync('runs/'+p.id+'/receipt.json'))
 for(const p of done){
  const a=answer(receipt(p)),inp=JSON.parse(p.input)
  assert.ok(Array.isArray(a),p.id)
  assert.deepEqual(a.map(x=>x.key).sort(),inp.map(x=>x.key).sort(),p.id)
  for(const x of a){
   assert.ok(['overreach','contradicted','unclear','supported'].includes(x.F)&&typeof x.A==='boolean'&&['complete','incomplete','none'].includes(x.R),JSON.stringify(x))
   assert.ok(!results[p.family].has(x.key))
   results[p.family].set(x.key,x)
  }
 }
 if(done.length!==judges.length){console.log(name,done.length+'/'+judges.length);continue}
 for(const t of load('check-'+name+'.json')){
  const a=t.out.map(x=>({...x,marks:Object.values(results).map(m=>m.get(x.key))}))
  for(const x of a){
   x.f=x.marks.every(j=>j.F==='supported')
   x.good=x.f&&x.marks.every(j=>j.A)
   x.weak=x.marks.some(j=>j.F==='overreach'||j.F==='contradicted')
   x.replacement=x.marks.every(j=>j.R==='complete')
   x.missing=x.marks.some(j=>j.R==='incomplete')
   x.source=x.sources.map(s=>s.pr||s.id).join(',')
  }
  const costs=t.costs.map(c=>receipt(w.find(p=>p.id===c.id)))
  rows.push({name,arm:t.arm,a,costs})
 }
}
const available=[...new Set(rows.map(x=>x.name))]
function summary(name,arm){
 const r=rows.filter(x=>(x.name===name||name==='all')&&x.arm===arm),a=r.flatMap(x=>x.a),c=r.flatMap(x=>x.costs)
 const n=f=>a.filter(f).length,sum=f=>c.reduce((s,x)=>s+f(x),0)
 const stats={n:a.length,singleGood:n(x=>x.good&&new Set(x.sources.map(y=>y.pr).filter(Boolean)).size<=1),F:n(x=>x.f),good:n(x=>x.good),bad:n(x=>x.weak),bothBad:n(x=>x.marks.every(j=>j.F==='overreach'||j.F==='contradicted')),split:n(x=>x.marks[0].F!==x.marks[1].F),replace:n(x=>x.good&&x.replacement),missing:n(x=>x.missing),exactDuplicates:a.length-new Set(a.map(x=>x.gate.text.toLowerCase().replace(/\W+/g,''))).size,uniqueGoodPRs:new Set(a.filter(x=>x.good).flatMap(x=>x.sources.map(s=>x.name+':'+(s.pr||s.id)))).size,
  tokens:sum(x=>x.usage.input_tokens+x.usage.output_tokens),seconds:Math.round(sum(x=>x.ms)/1000)}
 console.log(name,arm,JSON.stringify(stats))
 return {name,arm,...stats}
}
const stats=[...available,'all'].flatMap(n=>(n==='novu'?['both','engine','uncut','local']:['both','engine']).map(a=>summary(n,a)))
if(process.argv[2]==='save'&&available.length===4)write('mixed-scores.json',{stats,details:rows.flatMap(x=>x.a)})
if(process.argv[2]==='show')for(const {name,arm,a} of rows)if(name===process.argv[3])for(const x of a)if(!x.good||x.missing||process.argv[4]==='all')console.log(arm,x.source,x.key,x.marks.map(j=>j.F[0]+(j.A?'+':'-')+j.R[0]).join('/'),x.gate.text.slice(0,133))
