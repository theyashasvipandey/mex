import {load,read,verify,write,sha,freeze,key} from './collect.mjs'
import {prepare,lib,live,names} from './common.mjs'
import assert from 'node:assert/strict'
const imp=await lib(live)
const {localChoices}=await import(live+'local-choice.ts')
const mixed=verify('mixed'),steps=load('mix-index.json').filter(x=>x.arm==='both')
const plan=[],index=[]
for(const name of names){
 const ctx=await prepare(name,imp)
 const choices=await localChoices(ctx.obs,ctx.cands,ctx.tree)
 const options={decisions:true,choices}
 const packs=imp.w.packObservations(ctx.obs,[],false,true,options)
 for(const [i,items] of packs.entries()){
  const replay=steps.find(x=>x.name===name&&x.i===i)
  const original=mixed.find(x=>x.id===replay.id)
  const input=imp.w.normPrompt(items,[],false,true,options)
  assert.ok(input.length<=90000)
  assert.deepEqual(items.map(x=>x.id),replay.ids)
  if(input===original.input){
    index.push({...replay,arm:'linked',reused:true})
    console.log('unchanged',name,i)
    continue
  }
  const id=key()
  console.log('changed',name,i,input.length,[...choices.values()].map(c=>c.sites.map(s=>s.file)))
  plan.push({...original,input,id})
  index.push({...replay,arm:'linked',id})
 }
}
assert.equal(plan.length,1)
write('linked-index.json',index)
freeze('linked',plan,['mixed.sha','linked-index.json','linked-plan.mjs','linked-protocol.md',live+'local-choice.ts',live+'writer-prompts.ts',live+'norm-writer.ts'])
