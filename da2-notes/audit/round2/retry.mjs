import path from 'node:path'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {SETS} from '../../nr/lib/sets.mjs'
import {PinnedTree,collectGateEvidence,gatePrompt,parseGateWithCounts} from '../../scratch/join/version5/writer31.mjs'
const root=import.meta.dirname
const read=name=>JSON.parse(fs.readFileSync(path.join(root,name+'.json')))
const jobs=[]
for(const row of read('approved')){
 const {family,kit,v31}=row
 if(!row.proved.some(p=>p.verdict==='missing'))continue
 const set=SETS.dev.kits[kit]?SETS.dev:SETS.v5
 const tree=await PinnedTree.open(path.join(set.clones,kit),set.kits[kit].pin)
 const rules=row.proved.map(x=>x.rule)
 const evidence=await collectGateEvidence(tree,rules)
 const task=read('fresh-gate-'+family).tasks.find(t=>t.kit===kit&&t.v31===v31)
 assert.ok(task.prompt===gatePrompt(rules,evidence))
 const missing=parseGateWithCounts(read(task.key+'-'+family).response,rules,evidence).missing
 assert.deepEqual(missing,row.proved.filter(p=>p.verdict==='missing').map(x=>x.rule.id))
 const requested=rules.filter(r=>missing.includes(r.id))
 const prompt=gatePrompt(requested,evidence)
 jobs.push({key:'retry-'+task.key,family,requested,prompt})
}
fs.writeFileSync(path.join(root,'retry.json'),JSON.stringify({tasks:jobs}),{flag:'wx'})
console.log(jobs.map(x=>[x.key,x.family,x.requested.length]))
