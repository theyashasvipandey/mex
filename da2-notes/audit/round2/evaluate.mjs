import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {SETS} from '../../nr/lib/sets.mjs'
import {sha} from './ask.mjs'
const final=process.argv.includes('--final')
const verified=final||process.argv.includes('--verified')
const {PinnedTree,parseNorms,proveEntry,routeEntry,collectGateEvidence,gateBatches,gatePrompt,parseGateWithCounts}=await import('../../scratch/join/version5/'+(final?'final31':verified?'judge31':'writer31')+'.mjs')
const root=import.meta.dirname
const file=name=>path.join(root,name+'.json')
const read=name=>JSON.parse(fs.readFileSync(file(name)))
const {inputs,tasks}=read('fresh')
const rows=[],gates=[]
const focus=['a1801808','31363ffe','1762574d','98af9d72']
const cache=new Map()
for(const family of ['claude','codex'])for(const {key,kit,v31} of tasks){
 const response=key+'-'+family
 if(!fs.existsSync(file(response)))continue
 const {items,pin}=inputs.find(x=>x.kit===kit)
 const set=SETS.dev.kits[kit]?SETS.dev:SETS.v5
 const projectPath=path.join(set.clones,kit)
 if(!cache.has(kit))cache.set(kit,await PinnedTree.open(projectPath,pin))
 const tree=cache.get(kit)
 const {drafts,drops}=parseNorms(read(response).response,items,[],new Map(),[...tree.paths()],false,true,v31)
 const row={kit,key,family,v31,drops,count:drafts.length,proved:[],failed:[],eligible:[]}
 for(const draft of drafts){
  const proof=await proveEntry(draft.entry,draft.support,{tree,check:{projectPath},pinnedPatterns:{structuralFiles:2000}})
  const routed=routeEntry(proof,{host:'github.com',slug:set.kits[kit].slug},{id:read(response).model,version:'unknown'})
  if('dropped' in routed||draft.requiresPattern&&!routed.proven){row.failed.push([draft.entry.claim,routed.dropped??'requires proof']);continue}
  const obs=draft.support.observations.map(x=>x.id.slice(7,15))
  const {text,kind,anchors}=routed.proposal
  const rule={id:draft.support.key,text,kind,route:routed.route,scope:anchors?.scope??[],source:draft.support.source,...(v31?{support:proof.quotes.map(x=>x.quote)}:{})}
  const routedFinal=final?routeEntry(proof,{host:'github.com',slug:set.kits[kit].slug},{id:read(response).model,version:'unknown'},{gateKept:true,checkPreferences:v31}):undefined
  row.proved.push({obs,rule,quotes:proof.quotes.map(x=>x.quote),...(final?{statusIfKept:routedFinal.status,prior:routed.status}:{})})
  if(obs.some(id=>focus.includes(id)))console.log(family,v31,obs,rule.text.slice(0,140),rule.scope)
 }
 rows.push(row)
 const rules=row.proved.map(x=>x.rule)
 if(process.argv.includes('--gate')&&rules.length){
  assert.equal(new Set(rules.map(r=>r.id)).size,rules.length)
  const evidence=await collectGateEvidence(tree,rules)
  if(verified)evidence.namedInstructionCitations=v31
  for(const group of gateBatches(rules,evidence)){
   const prompt=gatePrompt(group,evidence)
   assert.ok(prompt.length<100000)
   const key='gate31-'+sha(prompt).slice(0,12)
   gates.push({key,prompt,family,kit,v31})
   if(!fs.existsSync(file(key+'-'+family)))continue
   const parsed=parseGateWithCounts(read(key+'-'+family).response,group,evidence)
   if(parsed.missing.length||parsed.unknown)console.log(key,parsed.missing,parsed.unknown)
   for(const {id,verdict} of parsed.results){
    const item=row.proved.find(x=>x.rule.id===id)
    item.verdict=verdict
    if(verdict==='keep')row.eligible.push(id)
   }
  }
 }
 console.log([family,kit,v31,drafts.length,row.proved.length,row.eligible.length,JSON.stringify(drops)].join(' '))
}
if(rows.length===2*tasks.length){
 fs.writeFileSync(file(final?'final':verified?'verified':'fresh-'+(gates.length?'gate-':'')+'results'),JSON.stringify(rows,null,2))
 for(const f of ['claude','codex'])if(gates.length){
  const jobs={tasks:gates.filter(x=>x.family===f).sort((a,b)=>a.key.localeCompare(b.key))}
  if(fs.existsSync(file('fresh-gate-'+f)))assert.deepEqual(read('fresh-gate-'+f),jobs)
  else fs.writeFileSync(file('fresh-gate-'+f),JSON.stringify(jobs))
 }
}
