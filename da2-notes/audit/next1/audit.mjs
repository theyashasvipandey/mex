import {readFileSync as raw,writeFileSync,existsSync} from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {SETS} from '../../nr/lib/sets.mjs'
import {gradedEntries,tokens} from '../evidence.mjs'
const sha=b=>createHash('sha256').update(b).digest('hex')
process.chdir(import.meta.dirname)
const read=f=>JSON.parse(raw(f))
const a=read('../int.json'),head=read('../third/report.json'),elig=read('../third/eligible.json')
const late=read('../decision1/history-index.json').late
const overlay=read('../round2/result.json'),meta=read('../round2/extra.json').filter(x=>x.key.startsWith('old-'))
const data=[],excluded=[],extras=[],only=[],audit=[],lookup=new Map(head.cases.map(e=>[[e.name,e.family,e.pr,e.event].join(':'),e]))
const targets=new Map(elig.map(e=>[[e.name,e.pr].join(':'),e]))
for(const [name,info] of Object.entries(a.repos)){
 const set=name.split('-')[0],kit=name.slice(set.length+1)
 assert.ok(['dev','v5'].includes(set))
 const dir=set==='dev'?'dev':'v5run'
 const {loadGradedRepo}=await import('../../'+dir+'/kit/score/grading-data.mjs')
 const {pairKey}=await import('../../'+dir+'/kit/score/packets.mjs')
 const r=loadGradedRepo(kit)
 assert.equal(r.digest,info.gradingDigest)
 const all=kit==='solace-nisshi'?null:raw(path.join(SETS[set].entries.cur,kit,'entries.json'))
 if(all)assert.equal(sha(all),info.entriesSha)
 const items=gradedEntries(all?JSON.parse(all):[])
 const archive=new Map(a.records.filter(x=>x.name===name).map(x=>[x.pr,x]))
 for(const family of ['claude','codex']){
  const {covers,wrong}=r.families[family]
  const cExtra=new Map(),wExtra=new Map()
  for(const p of meta.filter(p=>p.kit===kit)){
   const rows=overlay[family].old[p.key]
   if(p.kind==='covers')for(const {id,rules,contradicts} of rows)cExtra.set(pairKey(p.hash,p.eventHash[id]),{c:+rules.includes('R1'),x:+contradicts.includes('R1')})
   else wExtra.set(p.hash,{wrong:+rows[0].wrong})
  }
  for(const s of r.sessions){
   const pr=s.pr, rec=archive.get(pr)
   const events=s.events.filter(x=>x.ai==='nonAI')
   if(!rec||rec.reason){if(events.length)excluded.push({name,pr,family,n:events.length,reason:rec?.reason});continue}
   const base=s.arms.A0.rules, trail=s.arms.A1.rules.filter(x=>x.arm==='trail')
   assert.deepEqual(base.map(x=>x.hash).sort(),s.arms.A1.rules.filter(x=>x.arm!=='trail').map(x=>x.hash).sort())
   const early=new Set(rec.occurrences.filter(o=>o.kind==='early').map(o=>o.id))
   const learned=[...early].map(i=>items.get(i))
   const w=x=>(wrong[x.hash]??wExtra.get(x.hash))?.wrong
   const c=(x,e)=>covers[pairKey(x.hash,e.hash)]??cExtra.get(pairKey(x.hash,e.hash))
   const clean=(x,e)=>w(x)===0&&c(x,e)?.c===1&&events.every(o=>c(x,o)?.x===0)
   for(const [arm,rules] of [['mex',learned],['trail',trail]]){
    const flags=rules.filter(r=>w(r)===1||events.some(e=>c(r,e)?.x===1))
    const missing=rules.filter(r=>w(r)==null||events.some(e=>c(r,e)?.x==null||c(r,e)?.c==null))
    data.push({name,pr,family,arm,n:events.length,lines:rules.length,flags:flags.length,missing:missing.length,clean:rules.filter(r=>events.some(e=>clean(r,e))).length,earlyEstimated:rules.reduce((v,x)=>v+tokens(x.text??x.claim),0),allEstimated:arm==='mex'?rec.costs.hookTokens:null,oldLearned:arm==='mex'?rec.costs.oldLearnedTokens:null})
   }
   for(const e of events){
    const event=e.id,k=[name,family,pr,event].join(':'),v=lookup.get(k)
    assert.ok(v,k)
    const common=base.some(x=>clean(x,e)),t=trail.some(x=>clean(x,e)),m=learned.some(x=>clean(x,e))
    assert.equal(common,v.base);assert.equal(t,v.trailOnly);assert.equal(common||t,v.trail);assert.equal(common||m,v.mex)
    const target=targets.get([name,pr].join(':'))
    const matches=[...items.values()].filter(x=>clean(x,e))
    const absent=matches.filter(x=>!target?.answers.some(y=>y.family===family&&y.event===event&&y.id===x.id))
    if(!common&&absent.length)extras.push({name,pr,family,event,early:absent.some(y=>early.has(y.id)),ids:absent.map(x=>x.id)})
    if(!common&&t&&!v.plus)only.push({family,name,pr,event,known:matches.length,raw:e.block?.slice(0,220),hits:trail.filter(x=>clean(x,e)).map(x=>x.text)})
    const delta=late.find(z=>z.name===name&&z.family===family&&z.event===event&&z.pr===pr)
    assert.equal(!!delta,v.any&&!v.plus)
    const jobs=delta?.alternatives.filter(z=>z.when==='late')??[]
    const until=jobs.some(z=>/^(Title a new-icon PR|Target feature PRs|Before opening a new-icon PR|Optimize icon SVGs before submitting)/.test(z.claim))
    audit.push({...v,resubmit:v.plus||until,byEnd:v.plus||v.any,available:common||matches.length>0,misses:matches.length,uncertain:[...items.values()].some(x=>w(x)==null||c(x,e)?.c==null||events.some(z=>c(x,z)?.x==null))})
   }
  }
 }
}
assert.equal(audit.length,1424)
const findings={excluded,extras,only,audit,data}
if(!existsSync('audit.json'))writeFileSync('audit.json',JSON.stringify(findings,null,2),{flag:'wx'})
else assert.equal(sha(JSON.stringify(read('audit.json'))),sha(JSON.stringify(findings)))
console.log('extras',extras.length,'excluded',excluded.length)
for(const family of ['claude','codex']){
 const rows=audit.filter(x=>x.family===family)
 const detail=Object.values(Object.groupBy(rows,r=>r.name))
 for(const metric of ['plus','resubmit','byEnd','available']){
  const deltas=detail.map(rs=>[rs[0].name,rs.length,rs.reduce((t,r)=>t+(+r[metric])-(+r.trail),0)])
  const diff=deltas.reduce((v,d)=>v+d[2],0),best=Math.max(...deltas.map(d=>d[2]))
  let seed=12092026
  const random=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
  const bs=Array.from({length:20000},()=>{let t=0,n=0;for(let i=0;i<detail.length;i++){const d=deltas[Math.floor(random()*detail.length)];t+=d[2];n+=d[1]}return 100*t/n}).sort((a,b)=>a-b)
  console.log(family,metric,rows.filter(r=>r[metric]).length,rows.filter(r=>r.trail).length,'wins',deltas.filter(d=>d[2]>0).length,'losses',deltas.filter(d=>d[2]<0).length,'minus largest',diff-best,'CI',bs[500].toFixed(2),bs[19499].toFixed(2))
 }
 for(const arm of ['mex','trail']){
  const a=data.filter(x=>x.family===family&&x.arm===arm)
  const sum=k=>a.reduce((v,x)=>v+x[k],0)
  console.log(family,arm,a.length,'emitted',sum('lines'),'flags',sum('flags'),'missing',sum('missing'),'flagged sessions',a.filter(x=>x.flags).length,'clean',sum('clean'),'text',sum('earlyEstimated'),'all',sum('allEstimated'),'learned',sum('oldLearned'))
 }
}
