import {lib,live,old,names,prepare} from './common.mjs'
import {sha,read,verify,load} from './collect.mjs'
import assert from 'node:assert/strict'
const imp=await lib(live)
const {localChoices}=await import(live+'local-choice.ts')
const writer=verify('writer')
const mixed=verify('mixed'),uncut=verify('uncut')
const steps=[...load('assignment.json'),...load('mix-index.json'),...load('uncut-index.json')]
const {obs,prior,cands}=load('../hono-novu-14/candidate-novu-claude-code/interrupted.json')
for(const name of names){
 const ctx=await prepare(name,imp)
 const scoped=await localChoices(ctx.obs,ctx.cands,ctx.tree)
 const note=[...scoped.keys()].map(id=>ctx.obs.find(o=>o.id===id).pull)
 const older=await lib(old)
 const compare=[...new Set([false,true])]
 for(const legacy of compare)for(const check of compare)for(const earlier of [[],[{id:'r42',claim:'Keep retired code out of the stable branch.',refused:true}]]){
   const a=older.w.packObservations(ctx.obs,earlier,legacy,check),b=imp.w.packObservations(ctx.obs,earlier,legacy,check)
   assert.deepEqual(a,b)
   for(let i=0;i<a.length;i++)assert.equal(sha(older.w.normPrompt(a[i],earlier,legacy,check)),sha(imp.w.normPrompt(b[i],earlier,legacy,check)))
 }
 for(const arm of ['v33','both','uncut']){
  const options={decisions:arm!=='v33',choices:arm==='uncut'?scoped:undefined}
  const packs=imp.w.packObservations(ctx.obs,[],false,true,options)
  for(const [i,b] of packs.entries()){
    const records=steps.filter(x=>x.name===name&&x.i===i)
    const k=records.find(x=>x.arm===arm)??records.find(x=>x.arm==='both')
    const job=[...writer,...mixed,...uncut].find(p=>p.id===k.id)
    const input=imp.w.normPrompt(b,[],false,true,options)
    assert.equal(sha(input),sha(job.input),name+' '+arm+' '+i+': '+input.length+' expected '+job.input.length+' at '+[...input].findIndex((c,i)=>c!==job.input[i]))
    assert.ok(input.length<=90000)
  }
  console.log(name,arm,packs.length,'matching prompts',note)
 }
 if(name==='novu'){
  const choices=await localChoices(obs,new Map(cands.map(c=>[c.id,c])),ctx.tree)
  assert.deepEqual(choices,scoped)
  const options={decisions:true,choices}
  const earlier=prior.map(x=>({id:x.entryId,claim:x.claim,refused:false}))
  console.log('with actual prior',earlier.length,imp.w.packObservations(obs,earlier,false,true,options).map(b=>imp.w.normPrompt(b,earlier,false,true,options).length))
 }
}
