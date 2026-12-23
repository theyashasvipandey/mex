import {lib,old,prepare,names} from './common.mjs'
import {load,read,sha,freeze,verify,write,shuffle,key} from './collect.mjs'
import {cases} from './ground.mjs'
import assert from 'node:assert/strict'
const imp=await lib()
const system=verify('writer')[0].system
const plan=[],assign=[]
const files=['mix.mjs','mix-protocol.md','both.txt','ground.mjs','decision-ask.txt','writer.sha','grounds.sha','scores.json','gated.json']
for(const name of names){
 const ctx=await prepare(name,imp)
 const locals=await cases(ctx)
 const original=load('assignment.json').filter(x=>x.name===name&&x.arm==='v33')
 for(const step of original){
  const {i,ids}=step
  const items=ids.map(id=>ctx.obs.find(x=>x.id===id))
  const ordered=items.slice().sort((a,b)=>a.at.localeCompare(b.at)||a.id.localeCompare(b.id))
  const {fixed,evidence}=imp.w.normParts(items,[],false,true)
  const index=fixed.indexOf('\n\nFor a process rule, add optional check')
  assert.ok(index>0&&sha(fixed+evidence)===step.prompt)
  const core=read('both.txt').trim()+fixed.slice(index)
  const trialIds=ordered.filter(x=>locals.has(x.id)).map(x=>x.id)
  for(const arm of trialIds.length?['both','local']:['both']){
    const rows=evidence.split('\n').map((line,k)=>JSON.stringify({...JSON.parse(line),local:locals.get(ordered[k].id)}))
    const input=arm==='both'?core+evidence:core+read('decision-ask.txt').trim()+'\n'+rows.join('\n')
    const id=key()
    console.log(name,i,arm,trialIds.length,input.length,Buffer.byteLength(input))
    assert.ok(Buffer.byteLength(input)<130000)
    assign.push({id,name,i,arm,ids,trialIds})
    plan.push({id,family:'codex',system,input})
  }
 }
}
write('mix-index.json',assign)
freeze('mixed',shuffle(plan),[...files,'mix-index.json'])
