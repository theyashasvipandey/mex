import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {SETS,prRows} from '../../nr/lib/sets.mjs'
import {decode} from '../practice-lib.mjs'
import {gradedEntries,evidence} from '../evidence.mjs'
import {sha} from '../round2/ask.mjs'
const dir=import.meta.dirname
const read=f=>JSON.parse(fs.readFileSync(path.resolve(dir,f)))
const old=read('../round2/compared.json').cases, frozen=read('../int.json')
const eligible=read('eligible.json')
const hookSha='2901d71f3615932872c20fe34bf66c195901ce2d54d8bb1698c31614670a81a6'
const cliSha='ed76d97aacefaf2e4a79849c779126330054cebd69ebcba8142782c378c4db52'
const productRev='7e9d419351c1c90b6207020812b040486e355676'
const families=['claude','codex']
const key=x=>[x.name,x.family,x.pr,x.event].join(':')
assert.equal(new Set(old.map(key)).size,1424)
const pending=[],excluded=[],replays=[],early=new Set(),any=new Set()
for(const [name,rows] of Object.entries(Object.groupBy(eligible,x=>x.name))){
 const {kit,set}=rows[0], m=set==='dev'?'dev':'v5run'
 const {loadGradedRepo}=await import('../../'+m+'/kit/score/grading-data.mjs')
 const {pairKey}=await import('../../'+m+'/kit/score/packets.mjs')
 const data=loadGradedRepo(kit)
 assert.equal(data.digest,frozen.repos[name].gradingDigest)
 const bytes=fs.readFileSync(path.resolve(SETS[set].entries.cur,kit,'entries.json'))
 assert.equal(sha(bytes),frozen.repos[name].entriesSha)
 const items=gradedEntries(JSON.parse(bytes))
 const official=prRows(set,kit)
 for(const row of rows){
  const {pr,answers}=row,label='h36-'+kit+'-'+pr
  const folder='../practice/'+label, pair=folder+'/'+pr+'-candidate'
  if(!fs.existsSync(path.resolve(dir,folder,'summary.json'))){pending.push(label);continue}
  const [summary]=read(folder+'/summary.json')
  assert.equal(summary.pr,pr)
  if(summary.reason){excluded.push({name,pr,reason:summary.reason});continue}
  const rec=read(pair+'/trace.json')
  const spec=official.find(x=>x.number===pr)
  const expect={base:spec.baseSha,head:spec.headSha,pr,kit,set,files:spec.files.length,hookSha,cliSha,productRev,entriesSha:sha(bytes)}
  for(const [k,v] of Object.entries(expect))assert.equal(rec[k],v,label+' '+k)
  const raw=fs.readFileSync(path.resolve(dir,pair,'calls.jsonl'),'utf8')
  const calls=raw.trim().split('\n').map(x=>JSON.parse(x))
  assert.deepEqual(rec.trace,calls)
  for(const c of calls){
   const out=decode(c.raw,c.event)
   assert.ok(!out.malformed)
   assert.equal(c.text,out.text)
  }
  const ev=evidence(rec,items)
  assert.ok(!ev.reason)
  assert.deepEqual(ev.occurrences,rec.evidence.occurrences)
  const ids=when=>new Set(ev.occurrences.filter(o=>o.kind===when).map(o=>o.id))
  const first=ids('early'),last=ids('late')
  const events=data.sessions.find(s=>s.pr===pr).events.filter(x=>x.ai==='nonAI')
  const checks={}
  for(const family of families){
   const {covers,wrong}=data.families[family]
   const judged=[...first].map(id=>{
    const {claim,hash}=items.get(id)
    const coverage=events.map(x=>covers[pairKey(hash,x.hash)])
    const w=wrong[hash]?.wrong
    const contradiction=coverage.some(x=>x?.x===1)
    const missing=coverage.some(x=>x?.x==null||x?.c==null)||w==null
    return {id,claim,wrong:w,contradiction,missing}
   })
   checks[family]=judged
  }
  const hits=answers.filter(a=>first.has(a.id)||last.has(a.id)).map(a=>{
   const k=key({...a,name,pr})
   assert.ok(old.some(r=>key(r)===k&&!r.base))
   const before=first.has(a.id)
   if(before)early.add(k)
   any.add(k)
   return {...a,before}
  })
  replays.push({name,pr,sha:sha(raw),calls:calls.length,estimated:ev.cost.hookTokens,denied:rec.denials.length,
   occurrences:Object.fromEntries(Object.entries(Object.groupBy(ev.occurrences,o=>o.kind)).map(([k,list])=>[k,list.length])),checks,hits})
 }
}
const cases=old.map(x=>({...x,first:x.base||early.has(key(x)),any:x.base||any.has(key(x))}))
const summary=rows=>{
 const count=cond=>rows.filter(cond).length
 return {n:rows.length,base:count(r=>r.base),trail:count(r=>r.trail),old:count(r=>r.mex),
  early:count(r=>r.first),laterIncluded:count(r=>r.any),earlyOnlyWins:count(r=>r.first&&!r.trail),trailOnlyWins:count(r=>r.trail&&!r.first)}
}
const table={},detail={}
for(const family of families){
 const rows=cases.filter(r=>r.family===family)
 const evaluated=replays.map(x=>x.checks[family])
 const flags=list=>({exposures:list.length,wrong:list.filter(r=>r.wrong===1).length,contradiction:list.filter(r=>r.contradiction).length,unknown:list.filter(r=>r.missing).length})
 table[family]={all:summary(rows),other:summary(rows.filter(r=>r.name!=='dev-devicon')),
   flags:flags(evaluated.flat()),flaggedSessions:evaluated.filter(v=>v.some(x=>x.wrong===1||x.contradiction)).length}
 detail[family]=Object.fromEntries(Object.entries(Object.groupBy(rows,r=>r.name)).map(([k,v])=>[k,summary(v)]))
}
console.log(JSON.stringify({finished:replays.length,excluded,pending:pending.length,table}))
const output={hookSha,cliSha,productRev,pending,excluded,replays,table,detail,cases}
const final=path.resolve(dir,'score.json')
if(pending.length)fs.writeFileSync(path.resolve(dir,'progress.json'),JSON.stringify(output,null,2))
else if(fs.existsSync(final))assert.deepEqual(JSON.parse(fs.readFileSync(final)),JSON.parse(JSON.stringify(output)))
else fs.writeFileSync(final,JSON.stringify(output,null,2),{flag:'wx'})
