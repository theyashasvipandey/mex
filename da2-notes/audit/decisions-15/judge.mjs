import {read,load,write,verify,answer,get,freeze,shuffle,key,sha} from './collect.mjs'
import {names,lib,prepare,inspect,receipt} from './common.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const writer=verify('writer')
const imp=await lib()
const sel=process.argv[2],idx=names.indexOf(sel)
assert.ok(idx>=0)
const context=await prepare(sel,imp)
const both=[]
for(const arm of ['v33','rev']){
 const trial=await inspect(imp,context,arm,writer)
 console.log(sel,arm,trial.parsed,trial.count,trial.drops)
 both.push(trial)
}
const pool=new Map(),guide=[]
for(const {out} of both)for(const rec of out){
 const {gate:g,sources,action}=rec
 const evidence=sources.map(({id,pr,kind,q})=>{
  const c=context.cands.get(id)
  const compact=s=>(s||'').replace(/\s+/g,' ').trim()
  const whole=compact(c?.text)
  const qn=compact(q),at=whole.indexOf(qn)
  let passage
  if(at>=0&&whole.length>qn.length){
   let start=Math.max(0,at-220)
   passage=(start?'…':'')+whole.slice(start,at+qn.length+290)+(whole.length>at+qn.length+290?'…':'')
  }
  return {pr,kind,path:c?.path,quote:qn,passage}
 })
 const data={project:sel,rule:g.text,scope:g.scope,evidence}
 if(action!==g.text)data.summary=action
 const s=JSON.stringify(data)
 if(!pool.has(s))pool.set(s,{key:key().slice(0,7),...data})
 rec.key=pool.get(s).key
}
const baselineSystem=load('../hono-novu-14/judge/novu.json').plan[0].system
const system=baselineSystem.replace(' Return ONLY',' Also grade R (complete, incomplete, or none) for a concrete replacement: if a cited passage prescribes a specific alternative for the very choice stated by this rule, does the rule name it? Use none if no such clear alternative appears. Return ONLY').replace('fields key, F','fields key, R, F')
assert.ok(system.includes('fields key, R, F'))
const plan=[]
for(const family of ['codex','claude']){
 const cards=shuffle([...pool.values()])
 while(cards.length){
  const pack=[cards.shift()]
  while(cards.length&&pack.length<14&&JSON.stringify([...pack,cards[0]]).length<=25500)pack.push(cards.shift())
  plan.push({id:key(),family,system,input:JSON.stringify(pack)})
 }
}
const name='judge-'+sel
console.log(name,pool.size,'unique cards')
write(sel+'-trial.json',both)
freeze(name,plan,[sel+'-trial.json','writer.sha','assignment.json','common.mjs','judge.mjs',...both.flatMap(z=>z.costs.map(c=>'runs/'+c.id+'/receipt.json'))])
