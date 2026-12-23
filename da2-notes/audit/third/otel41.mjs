import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {SETS} from '../../nr/lib/sets.mjs'
import {PinnedTree,existingKnowledge,parseRecent,recentProcess,normPrompt,parseNorms,proveEntry,routeEntry,collectGateEvidence,gateBatches,gatePrompt,parseGateWithCounts,Observation} from '../../scratch/join/version5/g41.mjs'
import {sha,ask} from '../round2/ask.mjs'
const family=process.argv[2]
const kit='otel-python-contrib',set=SETS.dev
const projectPath=path.join(set.clones,kit),pin=set.kits[kit].pin
const tree=await PinnedTree.open(projectPath,pin)
const slug=set.kits[kit].slug
assert.ok(tree)
const dup=await existingKnowledge(tree,'recent')
const read=f=>JSON.parse(fs.readFileSync(f))
const dump=read('dev/dumps-r4/'+kit+'.json'),grant=read('scratch/third-extract/alt-grants.json')[kit]
assert.ok(dump.until<'2026-05-23')
const sources=new Map(dump.sources.map(([k,s])=>{
 assert.ok(s.at<dump.until&&(!s.completed||s.completed<dump.until))
 return [k,s.kind!=='closed'?s:grant.includes(k)?{...s,writeVerified:true}:{...s,cite:false}]
}))
const out={}
for(const version of [31,32]){
 const parsed=parseRecent(dump.text,sources,dup,true,version>=32)
 const {candidates,observations:items}=recentProcess(parsed?.process??[])
 const row=out[version]={pin,observations:items.length,findings:(parsed?.process??[]).map(f=>[f.for_agent,f.citations.length]),decisions:parsed?.decisions.map(x=>x.for_agent)}
 for(const o of items)Observation.parse(o)
 console.log(version,items.length,row.findings.map(x=>x[1]))
 if(!items.length)continue
 const prompt=normPrompt(items,[],false,true)
 row.key='o40-'+sha(prompt).slice(0,16)
 console.log(version,row.key,prompt.length)
 if(!family)continue
 const reply=ask(family,row.key,prompt,{effort:'high'})
 const {drafts,drops}=parseNorms(reply.response,items,[],new Map(candidates.map(c=>[c.id,c])),[...tree.paths()],false,true,true)
 row.drops=drops
 row.proofs=[]
 const rules=[]
 for(const draft of drafts){
  const proof=await proveEntry(draft.entry,draft.support,{tree,check:{projectPath},pinnedPatterns:{structuralFiles:2000}})
  const model={id:reply.model,version:'unknown'}
  const routed=routeEntry(proof,{host:'github.com',slug},model)
  const status={text:draft.entry.claim}
  row.proofs.push(status)
  if('dropped' in routed||draft.requiresPattern&&!routed.proven){status.drop=routed.dropped??'needs-proof';continue}
  const {text,kind,anchors}=routed.proposal
  const id=draft.support.key
  rules.push({id,text,kind,route:routed.route,scope:anchors?.scope??[],source:draft.support.source,support:proof.quotes.map(x=>x.quote)})
  const final=routeEntry(proof,{host:'github.com',slug},model,{gateKept:true,checkPreferences:true})
  Object.assign(status,{id,ifKept:final.status??final.dropped})
 }
 if(!rules.length)continue
 const evidence=await collectGateEvidence(tree,rules,[],version>=32)
 evidence.namedInstructionCitations=true
 for(const batch of gateBatches(rules,evidence)){
  const question=gatePrompt(batch,evidence)
  const key='r40-'+sha(question).slice(0,16)
  const gate=ask(family,key,question,{effort:'high'})
  const {results,missing,unknown}=parseGateWithCounts(gate.response,batch,evidence)
  assert.equal(unknown+missing.length,0)
  for(const {id,verdict} of results)Object.assign(row.proofs.find(p=>p.id===id),{key,verdict})
 }
}
const dest=path.join(import.meta.dirname,'otel41-'+(family||'input')+'.json')
if(fs.existsSync(dest))assert.deepEqual(JSON.parse(fs.readFileSync(dest)),JSON.parse(JSON.stringify(out)))
else fs.writeFileSync(dest,JSON.stringify(out,null,2),{flag:'wx'})

