import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {SETS} from '../../nr/lib/sets.mjs'
import {PinnedTree,gatePrompt,gateBatches,collectGateEvidence} from '../../scratch/join/version5/g37.mjs'
import {sha} from '../round2/ask.mjs'
const read=f=>JSON.parse(fs.readFileSync(path.resolve(import.meta.dirname,f)))
const samples=read('../round2/matched.json').tasks.filter(x=>x.i===1&&x.kit!=='controls')
samples.unshift({kit:'devicon',group:read('../third-behavior/devicon-gate.json')})
const jobs=[]
for(const {kit,group,prompt:old} of samples){
 const s=SETS.dev.kits[kit]?SETS.dev:SETS.v5
 const tree=await PinnedTree.open(path.resolve(s.clones,kit),s.kits[kit].pin)
 assert.ok(tree)
 for(const check of [false,true]){
  const e=await collectGateEvidence(tree,group,[],check)
  e.namedInstructionCitations=true
  assert.equal(gateBatches(group,e).length,1)
  const prompt=gatePrompt(group,e)
  if(!check&&old) assert.equal(sha(prompt),sha(old))
  const key='g37-'+sha(prompt).slice(0,16)
  const guides=[...(e.guides??[])]
  console.log(kit,check,prompt.length,guides.length,guides.map(([id,files])=>[id.slice(-4),files.map(f=>f.lines.map(x=>x.line).join(',')).join('/')]))
  jobs.push({kit,check,key,prompt,group,evidence:{...e,named:[...e.named],guides}})
 }
}
const file=path.resolve(import.meta.dirname,process.argv[2]||'guides.json')
if(fs.existsSync(file))assert.deepEqual(JSON.parse(fs.readFileSync(file)),JSON.parse(JSON.stringify(jobs)))
else fs.writeFileSync(file,JSON.stringify(jobs,null,2),{flag:'wx'})
