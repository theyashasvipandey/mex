import {names,lib,prepare,receipt,old} from './common.mjs'
import {write,load,read,verify,freeze,key,sha,shuffle} from './collect.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const {gate,...rest}=await lib()
const plan=[],records=[],files=['gate-plan.mjs','gate-protocol.md','writer.sha','common.mjs',old+'norm-gate.ts',old+'gate-evidence.ts']
const system=verify('writer')[0].system
const preparePlan=process.argv[2]==='freeze'
const assignments=preparePlan?[]:load('gate-index.json')
const history=preparePlan?[]:verify('gates')
let scores=!preparePlan&&fs.existsSync('scores.json')?load('scores.json').details:[]
const results=[]
for(const name of names){
 const {tree}=await prepare(name,rest)
 const f=name+'-trial.json'
 files.push(f)
 for(const {arm,out} of load(f)){
  const rules=out.map(x=>x.gate)
  const evidence={...await gate.collectGateEvidence(tree,rules,[],true),defaults:[],namedInstructionCitations:true}
  const batches=gate.gateBatches(rules,evidence,false,gate.gateRuleLimit(33))
  for(const [i,b] of batches.entries()){
   const input=gate.gatePrompt(b,evidence,false)
   if(preparePlan){
    const id=key()
    plan.push({id,family:'claude',system,input})
    records.push({id,name,arm,i,n:b.length})
    console.log(name,arm,i,b.length,input.length)
    continue
   }
   const {id}=assignments.find(x=>x.name===name&&x.arm===arm&&x.i===i)
   const p=history.find(x=>x.id===id)
   assert.ok(p&&input===p.input)
   if(!fs.existsSync('runs/'+id+'/receipt.json'))continue
   const r=receipt(p)
   const {results:v,missing}=gate.parseGate(r.response,b,evidence,false)
   const kept=v.filter(x=>x.verdict==='keep')
   const keyOf=id=>out.find(x=>x.gate.id===id).key
   const marked=kept.map(x=>scores.find(y=>y.key===keyOf(x.id)&&y.arm===arm))
   console.log(name,arm,i,kept.length+'/'+b.length,'both good',marked.filter(x=>x?.good).length,'missing',missing.length,'unscored',marked.filter(x=>!x).length)
   for(const x of b)results.push({name,arm,i,key:keyOf(x.id),id:x.id,verdict:v.find(y=>y.id===x.id)?.verdict??'missing'})
  }
 }
}
if(preparePlan){write('gate-index.json',records);freeze('gates',shuffle(plan),[...files,'gate-index.json'])}
else if(process.argv[2]==='save'){assert.equal(results.length,scores.length);write('gated.json',results)}
