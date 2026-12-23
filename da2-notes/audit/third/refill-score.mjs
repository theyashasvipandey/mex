import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {gradedEntries,evidence,tokens} from '../evidence.mjs'
import {decode} from '../practice-lib.mjs'
import {loadGradedRepo} from '../../dev/kit/score/grading-data.mjs'
import {pairKey} from '../../dev/kit/score/packets.mjs'
import {prRows} from '../../nr/lib/sets.mjs'
import {sha} from '../round2/ask.mjs'
const dir=import.meta.dirname
const bytes=f=>fs.readFileSync(path.resolve(dir,f))
const read=f=>JSON.parse(bytes(f))
const manifest=read('refill.json')
assert.deepEqual(manifest.families.claude,manifest.families.codex)
const {selected,arms}=manifest, rows=prRows('dev','devicon')
const data=loadGradedRepo('devicon')
assert.equal(data.digest,read('../int.json').repos['dev-devicon'].gradingDigest)
const families=['claude','codex']
const pairs=[],summary={}
for(const arm of arms){
 const folder='../practice/ref46-'+arm, results=read(folder+'/summary.json')
 const source=bytes('icons-'+arm+'.json'), items=gradedEntries(JSON.parse(source))
 assert.deepEqual(results.map(r=>r.pr),selected)
 const tally=summary[arm]={calls:0,hookTokens:0,earlyLearnedTokens:0,early:0,late:0,events:0}
 for(const family of families)tally[family]={clean:0,flagged:0,unknown:0}
 for(const {pr,reason} of results){
  assert.equal(reason,null)
  const base=folder+'/'+pr+'-candidate/',rec=read(base+'trace.json'),spec=rows.find(x=>x.number===pr)
  const expected={pr,kit:'devicon',set:'dev',entriesSha:sha(source),files:spec.files.length,base:spec.baseSha,head:spec.headSha,
   productRev:'23caaf960044b2d28591a243fe14115a8781523f',hookSha:'2901d71f3615932872c20fe34bf66c195901ce2d54d8bb1698c31614670a81a6',
   cliSha:'33232f5ba5eff654813801fbd0f3ac9ddff447b3b6cda4d3df187a427c855ef7'}
  for(const [k,v] of Object.entries(expected))assert.equal(rec[k],v,k)
  const raw=bytes(base+'calls.jsonl')
  assert.deepEqual(rec.trace,raw.toString().trim().split('\n').map(x=>JSON.parse(x)))
  for(const c of rec.trace){
   const out=decode(c.raw,c.event)
   assert.ok(!out.malformed)
   assert.equal(c.text,out.text)
  }
  assert.deepEqual(rec.denials,[])
  const ev=evidence(rec,items)
  assert.ok(!ev.reason)
  assert.deepEqual(ev.occurrences,rec.evidence.occurrences)
  const ids=kind=>[...new Set(ev.occurrences.filter(x=>x.kind===kind).map(x=>x.id))]
  const early=ids('early'),late=ids('late')
  const events=data.sessions.find(x=>x.pr===pr).events.filter(x=>x.ai==='nonAI')
  const lines=rec.trace.filter(c=>['start','prompt','preRead','postRead','read'].includes(c.tag.split(' ')[0])).flatMap(c=>c.text.split('\n')).filter(l=>/\bmx_deep[a-z0-9]+\b/u.test(l))
  const stats={calls:rec.trace.length,hookTokens:ev.cost.hookTokens,earlyLearnedTokens:lines.reduce((n,l)=>n+tokens(l),0),early:early.length,late:late.length,events:events.length}
  for(const [k,v] of Object.entries(stats))tally[k]+=v
  const checks={}
  for(const family of families){
   const {wrong,covers}=data.families[family],hits=new Set()
   const judged=early.map(id=>{
    const {hash}=items.get(id)
    const grades=events.map(e=>covers[pairKey(hash,e.hash)])
    const flagged=wrong[hash]?.wrong===1||grades.some(c=>c?.x===1)
    const unknown=wrong[hash]?.wrong==null||grades.some(c=>c?.x==null||c?.c==null)
    if(flagged)tally[family].flagged++
    if(unknown)tally[family].unknown++
    if(!unknown&&!flagged)grades.forEach((g,i)=>{if(g.c===1)hits.add(events[i].id)})
    return {id,hash,flagged,unknown}
   })
   tally[family].clean+=hits.size
   checks[family]={hits:[...hits],judged}
  }
  if(arm==='original')pairs.push({pr})
  const p=pairs.find(p=>p.pr===pr)
  p[arm]={early,late,stats,checks,sha:sha(raw),tags:rec.trace.map(c=>c.tag)}
  if(arm!=='original'){
   assert.deepEqual(p.original.tags,p[arm].tags)
   for(const kind of ['early','late']){
    const extra=p[arm][kind].filter(id=>!p.original[kind].includes(id))
    p[arm][kind+'Added']=extra.map(id=>items.get(id))
   }
  }
 }
}
console.log(summary)
for(const p of pairs)console.log(p.pr,...['earlyAdded','lateAdded'].map(k=>[...p.claude[k].map(x=>x.id.slice(-4))]))
const file=path.resolve(dir,'refill-score.json')
if(fs.existsSync(file))assert.deepEqual(read('refill-score.json'),{summary,pairs})
else fs.writeFileSync(file,JSON.stringify({summary,pairs},null,2),{flag:'wx'})
