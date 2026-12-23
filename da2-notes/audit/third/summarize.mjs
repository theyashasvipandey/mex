import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {sha} from '../round2/ask.mjs'
import {tokens} from '../evidence.mjs'
const read=f=>JSON.parse(fs.readFileSync(path.resolve(import.meta.dirname,f)))
const report=read('score.json')
assert.equal(report.pending.length,0)
const {packets,rows,unmatched}=read('fill44.json')
const checks=[],charges=[],summaries={},cases=[]
const system=fs.readFileSync(path.resolve(import.meta.dirname,'../round2/system.txt'),'utf8')
for(const family of ['claude','codex']){
 const answers={}
 for(const p of packets){
  const {model,effort,response,fingerprint}=read('../round2/'+p.key+'-'+family+'.json'),prompt=p.prompt
  assert.equal(fingerprint,sha(JSON.stringify({family,model,effort,system,prompt})))
  const grades=JSON.parse(response.trim().replace(/^```(?:json)?\s*|\s*```$/gu,''))[p.kind]
  assert.deepEqual(grades.map(x=>x.id).sort(),[...(p.ids??Object.keys(p.map))].sort())
  for(const g of grades){
   if(p.kind==='wrong'){
    assert.equal(typeof g.wrong,'boolean')
    const a=answers[p.map[g.id]]??={}
    assert.equal(a.wrong,undefined)
    a.wrong=+g.wrong
   }else{
    assert.ok([...g.rules,...g.contradicts].every(x=>Object.hasOwn(p.map,x)))
    for(const [id,hash] of Object.entries(p.map)){
     const a=answers[hash]??={}
     assert.equal(a[g.id],undefined)
     a[g.id]={c:+g.rules.includes(id),x:+g.contradicts.includes(id)}
    }
   }
  }
 }
 const records=report.cases.filter(x=>x.family===family).map(x=>({...x,plus:x.first}))
 assert.equal(records.length,712)
 for(const [name,prs] of Object.entries(Object.groupBy(report.replays,x=>x.name))){
  const kit=name.slice(name.indexOf('-')+1),m=name.startsWith('dev-')?'dev':'v5run'
  const {loadGradedRepo}=await import('../../'+m+'/kit/score/grading-data.mjs')
  const {pairKey}=await import('../../'+m+'/kit/score/packets.mjs')
  const data=loadGradedRepo(kit)
  for(const {pr} of prs){
   const s=data.sessions.find(x=>x.pr===pr)
   const events=s.events.filter(e=>e.ai==='nonAI')
   const trail=s.arms.A1.rules.filter(t=>t.arm==='trail')
   const mex=rows.filter(r=>r.name===name&&r.pr===pr)
   const grade=data.families[family]
   const rec=read('../practice/h36-'+kit+'-'+pr+'/'+pr+'-candidate/trace.json')
   const lines=rec.trace.filter(c=>['start','prompt','preRead','postRead','read'].includes(c.tag.split(' ')[0])).flatMap(c=>c.text.split('\n')).filter(l=>/\bmx_deep[a-z0-9]+\b/u.test(l))
   if(family==='claude')charges.push({name,pr,mex:lines.reduce((n,l)=>n+tokens(l),0),trail:trail.reduce((n,l)=>n+tokens(l.text),0)})
   for(const arm of ['mex','trail'])for(const {hash,id} of arm==='mex'?mex:trail){
    const extra=arm==='mex'?answers[hash]:undefined
    const wrong=grade.wrong[hash]?.wrong??extra?.wrong
    const coverage=events.map(e=>({id:e.id,...(grade.covers[pairKey(hash,e.hash)]??extra?.[e.id])}))
    assert.ok(wrong!=null&&coverage.every(g=>g.c!=null&&g.x!=null))
    const contradicted=coverage.some(c=>c.x===1)
    checks.push({family,arm,name,pr,id,hash,wrong,contradicted})
    if(wrong||contradicted)continue
    if(arm==='mex')for(const c of coverage.filter(g=>g.c)){
     const x=records.find(x=>x.name===name&&x.pr===pr&&x.event===c.id)
     assert.ok(x)
     x.plus=true
    }
   }
  }
 }
 function counts(rs){
  const sum=k=>rs.reduce((t,r)=>t+Number(r[k]),0)
  return {n:rs.length,base:sum('base'),trail:sum('trail'),old:sum('mex'),frozen:sum('first'),plus:sum('plus'),throughStop:sum('any')}
 }
 const detail=Object.fromEntries(Object.entries(Object.groupBy(records,x=>x.name)).map(([n,r])=>[n,counts(r)]))
 const groups=Object.values(detail)
 const out=summaries[family]={all:counts(records),other:counts(records.filter(r=>r.name!=='dev-devicon')),detail}
 for(const arm of ['mex','trail']){
  const rows=checks.filter(c=>c.family===family&&c.arm===arm)
  const flags=rows.filter(c=>c.wrong||c.contradicted)
  out[arm]={total:rows.length,wrong:rows.filter(c=>c.wrong).length,contradictions:rows.filter(c=>c.contradicted).length,flagged:flags.length,
   sessions:new Set(flags.map(x=>x.name+'-'+x.pr)).size,estimatedTokens:charges.reduce((n,t)=>n+t[arm],0)}
 }
 for(const metric of ['frozen','plus']){
  let seed=12092026
  const random=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
  const deltas=Array.from({length:20000},()=>{
   let delta=0,n=0
   for(let j=0;j<groups.length;j++){
    const g=groups[Math.floor(random()*groups.length)]
    n+=g.n;delta+=g[metric]-g.trail
   }
   return 100*delta/n
  }).sort((a,b)=>a-b)
  const counts={wins:groups.filter(g=>g[metric]>g.trail).length,losses:groups.filter(g=>g[metric]<g.trail).length,projects:groups.length,interval:[deltas[500],deltas[19499]]}
  out[metric]=counts
 }
 console.log(family,JSON.stringify({...out,detail:undefined}))
 cases.push(...records)
}
const result={summaries,unmatched,charges,checks,cases}
const file=path.resolve(import.meta.dirname,'report.json')
if(fs.existsSync(file))assert.deepEqual(read('report.json'),JSON.parse(JSON.stringify(result)))
else fs.writeFileSync(file,JSON.stringify(result,null,2),{flag:'wx'})
