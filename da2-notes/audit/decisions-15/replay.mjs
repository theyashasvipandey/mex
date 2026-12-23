import {lib,old,live,prepare} from './common.mjs'
import {read,load,sha} from './collect.mjs'
import assert from 'node:assert/strict'
const v33=await lib(old),test=await lib(live)
import {execFileSync} from 'node:child_process'
const {paths:pinned}=await prepare('novu',v33)
const paths=process.argv.includes('pinned')?pinned:execFileSync('git',['-C','../hono-novu-14/novu','ls-files','-z'],{encoding:'utf8',maxBuffer:8<<20}).split('\0').filter(Boolean)
const archive='../hono-novu-14/'
const ref=load(archive+'parser-replay.json')
const {statesAction,polarityMismatch}=await import(old+'lesson-text.ts')
const {pinnedScope}=await import(old+'scope.ts')
let totals={before:0,after:0,added:0,removed:0}
for(const arm of ['beta','candidate']){
 const exporter=await lib(archive+arm+'/src/learn-deeper/')
 const {obs,reply,prior:saved,cands}=load(archive+arm+'-novu-claude-code/interrupted.json')
 const prior=saved.map(x=>({id:x.entryId,claim:x.claim,refused:false})),cand=new Map(cands.map(x=>[x.id,x]))
 const packs=exporter.w.packObservations(obs,prior,false,arm==='candidate')
 for(const [num,raw] of Object.entries(reply)){
  const b=packs[num],ordered=b.slice().sort((a,b)=>a.at.localeCompare(b.at)||a.id.localeCompare(b.id))
  assert.equal('sha256:'+sha(exporter.w.normPrompt(b,prior,false,arm==='candidate')),raw.promptHash)
  const baseline=ref.find(x=>x.rev===arm&&x.num===num)
  const parse=(imp,t,variant=false)=>imp.w.parseNorms(t,b,prior,cand,paths,false,true,true,variant)
  const get=result=>result.drafts.map(d=>d.entry.claim)
  const original=parse(v33,raw.text),current=parse(test,raw.text,true)
  if(!process.argv.includes('pinned'))assert.deepEqual(get(original),baseline.candidate.drafts)
  assert.deepEqual(get(parse(test,raw.text)),get(original))
  totals.before+=original.drafts.length;totals.after+=current.drafts.length
  for(const r of JSON.parse(raw.text).norms){
   const s=JSON.stringify({norms:[r]}), before=parse(v33,s),after=parse(test,s,true)
   if(before.drafts.length!==after.drafts.length){
    totals[before.drafts.length?'removed':'added']++
    console.log(arm,num,JSON.stringify(before.drops),JSON.stringify(after.drops),r.text)
   }
   if(process.argv[2]==='diagnose'&&before.drafts.length===0){
    const why=Object.keys(before.drops).join(',')
    const items=r.support.map(id=>ordered[Number(id.slice(1))-1])
    console.log(arm[0]+num,why,r.text.slice(0,70),JSON.stringify(r.scope).slice(0,50))
    if(why==='invalid-claim-or-scope')console.log({kind:r.kind,act:statesAction(r.text,r.kind),scopes:r.scope==='repo'?'**':r.scope.map(x=>pinnedScope(x,paths)),quotes:items.map(x=>polarityMismatch(r.text,x.quote))})
   }
  }
 }
}
console.log(totals)
