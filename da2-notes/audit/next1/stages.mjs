import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {SETS} from '../../nr/lib/sets.mjs'
import {tokens} from '../evidence.mjs'
process.chdir(import.meta.dirname)
const read=f=>JSON.parse(fs.readFileSync(f)),sha=b=>createHash('sha256').update(b).digest('hex')
const {inventory}=read('../decision1/history-index.json'), {audit}=read('audit.json'), replays=read('../int.json')
const out=[],counts=[]
for(const [name,ref] of Object.entries(replays.repos)){
 const set=name.split('-')[0],kit=name.slice(set.length+1)
 assert.ok(['dev','v5'].includes(set))
 const recordPath='../../scratch/nr/run/int/'+name
 const bytes=fs.readFileSync(recordPath+'/dump.jsonl'),state=read(recordPath+'/state.json')
 assert.equal(sha(bytes),ref.dumpSha)
 assert.equal(state.productRev,replays.build.productRev)
 assert.equal(state.hookSha,replays.build.hookSha)
 const records=new Map(bytes.toString().trim().split('\n').map(l=>{const x=JSON.parse(l);return [x.pr,x]}))
 const entries=kit==='solace-nisshi'?null:fs.readFileSync(path.join(SETS[set].entries.cur,kit,'entries.json'))
 if(entries)assert.equal(sha(entries),ref.entriesSha)
 const items=(entries?JSON.parse(entries):[]).map(t=>t.mex)
 const trail=read('../../'+(set==='dev'?'dev':'v5run')+'/kit/score/items-'+kit+'.json').items.filter(x=>x.arm==='trail')
 counts.push({name,trail:trail.length,mex:items.length})
 for(const x of inventory.filter(x=>x.name===name)){
  const r=records.get(x.pr),e=items.find(i=>i.id===x.id)
  const t=read('../practice/h36-'+kit+'-'+x.pr+'/'+x.pr+'-candidate/trace.json')
  assert.equal(r.at,x.session);assert.equal(t.base,r.base);assert.equal(t.at,r.at)
  const status=Object.keys(r.verdicts??{}).filter(k=>r.verdicts[k].includes(x.id))
  assert.ok(status.length<=1)
  out.push({...x,verdict:status[0]??'unrecorded',active:e.status==='active',practice:e.practice?.verdict??null,hasQuote:!!e.source?.quote,hasFix:!!e.fix?.snippet,hasRef:!!e.source?.ref,checks:e.checks.map(c=>c.kind),base:r.base})
 }
}
function stats(rows,metric){
 const proj=Object.values(Object.groupBy(rows,x=>x.name))
 const deltas=proj.map(rs=>[rs[0].name,rs.length,rs.reduce((t,r)=>t+Number(r[metric])-Number(r.trail),0)])
 const diff=deltas.reduce((v,d)=>v+d[2],0),best=Math.max(...deltas.map(d=>d[2]))
 let seed=12092026
 const random=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 const bs=Array.from({length:20000},()=>{let t=0,n=0;for(let i=0;i<deltas.length;i++){const d=deltas[Math.floor(random()*deltas.length)];t+=d[2];n+=d[1]}return 100*t/n}).sort((a,b)=>a-b)
 return [rows.filter(r=>r[metric]).length,rows.filter(r=>r.trail).length,deltas.filter(d=>d[2]>0).length,deltas.filter(d=>d[2]<0).length,diff-best,+bs[500].toFixed(2),+bs[19499].toFixed(2)]
}
const flags=Object.fromEntries(Object.entries(Object.groupBy(out,x=>[x.verdict,x.active,x.practice,x.expired].join('.'))).map(([k,v])=>[k,v.length]))
console.log('flags',flags)
const results=[]
for(const family of ['claude','codex']){
 const rows=audit.filter(x=>x.family===family)
 for(const r of rows){
   const qs=out.filter(x=>x.name===r.name&&x.family===family&&x.pr===r.pr&&x.event===r.event)
   assert.equal(r.available,!!(r.base||qs.length))
   const current=qs.filter(x=>x.active&&!x.expired&&x.practice!=='not-followed'&&x.verdict==='held')
   r.held=!!(r.base||current.length)
   r.sourced=!!(r.base||current.some(x=>x.hasQuote&&x.hasRef))
   r.proved=!!(r.base||current.some(x=>x.checks.includes('quote')&&x.hasRef&&x.hasQuote))
   r.removed=!!(!r.base&&r.available&&!r.held)
 }
 const result={family,rows:rows.length,counts:{},detail:[]}
 for(const metric of ['plus','byEnd','available','held','sourced','proved']){
  result.counts[metric]=stats(rows,metric)
  console.log(family,metric,result.counts[metric].join(' '))
 }
 for(const [name,g] of Object.entries(Object.groupBy(rows,x=>x.name))){
   result.detail.push({name,n:g.length,...Object.fromEntries(['base','trail','plus','byEnd','available','held','sourced','proved'].map(k=>[k,g.filter(x=>x[k]).length]))})
 }
 results.push(result)
}
console.log('items',counts.reduce((t,r)=>t+r.mex,0),counts.reduce((t,r)=>t+r.trail,0))
const f='stages.json',s=JSON.stringify({counts,flags,results,out},null,2)
if(fs.existsSync(f))assert.equal(sha(fs.readFileSync(f)),sha(s));else fs.writeFileSync(f,s,{flag:'wx'})
