import fs from 'node:fs'
import assert from 'node:assert/strict'
import {read,save,open} from './batch.mjs'
import {spec} from './replay.mjs'
import {sha} from './runner.mjs'
const full=process.argv[2]!=='main'
const groups=full?['otel','pap','sql','cues']:['otel','pap','sql']
const rows=groups.flatMap(g=>read(g+'-joined.json').map(r=>({...r,group:g})))
assert.equal(rows.length,full?64:48)
assert.equal(new Set(rows.map(r=>r.tag)).size,rows.length)
const totals=xs=>Object.fromEntries(['calls','admitted','successful','input','cached','output','seconds','over','success','strict','recovered','direct','searchHit','post'].map(k=>[k,xs.reduce((s,x)=>s+Number(x[k]),0)]))
const archive={}
for(const g of groups)spec(g)
function record(file){
 const r=sha(fs.readFileSync(file))
 archive[file]=r
 return r
}
for(const g of groups){
 record(g+'-joined.json')
 record('frozen/'+g+'.json')
}
for(const file of ['historical.mjs','history-index.json','history-review.md','history-review.json','lookup.py','lookup2.py','lookup.json','lookup2.json','sizes.mjs','sizes.json','replay.mjs','summarize.mjs','blind.mjs','sensitivity.mjs','otel-review.md','pap-review.md','sql-review.md','PROTOCOL.md','CUES.md'])record(file)
for(const x of rows){
 const f='blind/'+x.tag+'.secondary.json'
 x.recovered=x.success||fs.existsSync(f)&&read(f).pass
 if(fs.existsSync(f))record(f)
 assert.equal(x.post,x.group==='cues'?x.arm==='R':x.id!=='http'&&x.arm!=='A')
 assert.ok(x.successful<=14&&x.calls>=x.successful)
 assert.ok(x.input>=x.cached)
}
const names={claude:'Sonnet',codex:'GPT'}
const data=[]
const get=(family,id,arm)=>{
 const found=rows.filter(x=>x.family===family&&x.id===id&&x.arm===arm)
 assert.equal(found.length,1)
 return found[0]
}
for(const family of ['claude','codex']){
 const subset=rows.filter(x=>x.family===family)
 const main=subset.filter(x=>x.group!=='cues')
 const additional=subset.filter(x=>x.group==='cues')
 const hosts=rows.filter(x=>x.family===family).sort((a,b)=>a.start.localeCompare(b.start))
 for(const [i,x] of hosts.entries())if(i)assert.ok(Date.parse(x.start)-Date.parse(hosts[i-1].start)>=hosts[i-1].seconds*1000-550)
 const baseline=main.filter(x=>x.arm==='A'&&x.id!=='http')
 const conditions={}
 for(const arm of 'ABCD'){
  const xs=main.filter(x=>x.arm===arm&&x.id!=='http')
  const flips=type=>xs.filter(x=>x[type]!==baseline.find(y=>y.id===x.id)[type]).map(x=>(x[type]?'+':'-')+x.id)
  const pairs=[['papcase','papcontrol'],['sqlcase','sqlcontrol']].map(ids=>ids.every(id=>get(family,id,arm).success))
  conditions[arm]={...totals(xs),changes:flips('success'),strictChanges:flips('strict'),pairs}
 }
 console.log(family,'main',JSON.stringify(totals(main)),'added',JSON.stringify(totals(additional)))
 for(const [key,val] of Object.entries(conditions))console.log(key,val.success,val.strict,val.recovered,val.input,val.output,val.changes.join(','),val.pairs.map(Number).join(''))
 const cases={}
 for(const id of ['genai','http','papcase','papcontrol','sqlcase','sqlcontrol']){
  cases[id]={}
  for(const x of subset.filter(x=>x.id===id)){
   const flags=[x.success?'Y':x.recovered?'F':'N',x.over?'!':'',x.direct?'r':x.searchHit?'s':''].join('')
   cases[id][x.arm]=flags
  }
  console.log(names[family],id,Object.entries(cases[id]).map(([k,v])=>k+v).join(' '))
 }
 data.push({family,main:totals(main),additional:totals(additional),http:totals(main.filter(x=>x.id==='http')),conditions,cases})
}
if(full){
 const content={data,hashes:archive}
 if(fs.existsSync('results.json'))assert.deepEqual(read('results.json'),content)
 else save('results.json',content)
 const cols=['group','id','family','model','arm','tag','post','calls','admitted','successful','over','direct','searchHit','action','edits','success','strict','recovered','functional','changedGroup','visitorChanged','input','cached','output','seconds']
 const csv=[cols.join(','),...rows.map(r=>cols.map(k=>String(r[k]??'')).join(','))].join('\n')+'\n'
 if(fs.existsSync('sessions.csv'))assert.equal(fs.readFileSync('sessions.csv','utf8'),csv)
 else fs.writeFileSync('sessions.csv',csv,{flag:'wx'})
}
