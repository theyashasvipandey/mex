import {lib,live,prepare} from './common.mjs'
import {load,sha,write} from './collect.mjs'
import assert from 'node:assert/strict'
const imp=await lib(live), {gate}=imp
const result=[]
for(const [project,source] of [['hono','check-hono'],['novu','linked-trial']]){
 const ctx=await prepare(project,imp)
 const packet=load(source+'.json')[0]
 const rules=packet.out.map(x=>x.gate)
 assert.ok(rules.length)
 const t=ctx.tree, one=t.read.bind(t), many=t.readMany.bind(t)
 const pair=[]
 for(const bulk of (project==='hono'?[false,true]:[true,false])){
  let calls=0,batches=0,files=0
  t.read=p=>{calls++;return one(p)}
  t.readMany=paths=>{batches++; files+=paths.length;return many(paths)}
  const begin=performance.now()
  const evidence={...await gate.collectGateEvidence(t,rules,[],true,bulk),defaults:[],namedInstructionCitations:true}
  const ms=Math.round(performance.now()-begin)
  const text=gate.gateBatches(rules,evidence).map(list=>gate.gatePrompt(list,evidence,false))
  const row={project,arm:packet.arm,n:rules.length,bulk,calls,batches,files,ms,sha:sha(JSON.stringify(text))}
  result.push(row)
  pair.push(row)
  console.log(row)
 }
 console.log('equal prompts', pair[0].sha===pair[1].sha)
}
write('reads-'+Date.now()+'.json',result)
