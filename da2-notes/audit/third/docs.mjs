import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {SETS} from '../../nr/lib/sets.mjs'
import {PinnedTree,docsPrompt,parseDocs,proveEntry,routeEntry,collectGateEvidence,gateBatches,gatePrompt,parseGateWithCounts} from '../../scratch/join/version5/g41.mjs'
import {documentCandidates,Reviewers,Gaps,packDocumentSources} from '../../scratch/join/version5/d47.mjs'
import {ask,sha} from '../round2/ask.mjs'
const family=process.argv[2]
assert.ok(!family||['claude','codex'].includes(family))
const f='CONTRIBUTING.md',kit='devicon',set=SETS.dev
const projectPath=path.join(set.clones,kit),{slug,pin}=set.kits[kit]
const tree=await PinnedTree.open(projectPath,pin)
assert.ok(tree)
const text=await tree.read(f)
const candidates=documentCandidates({id:f,at:'2026-05-01T00:00:00Z'},'doc',text,new Reviewers(),new Gaps()).filter(x=>!x.document.consumerUsage)
const batches=packDocumentSources(candidates)
assert.equal(batches.length,1)
const [batch]=batches
const orig=docsPrompt(batch)
const extra="Keep the trigger from the source section in the first sentence. Distinguish creating a new entry from changing an existing one. Keep alternatives and exceptions, including when something is optional or no longer required. Never turn an example into a constraint. Do not infer a policy about existing entries from submission instructions."
const variant=orig.replace('For each rule give:',extra+'\n\nFor each rule give:')
assert.notEqual(variant,orig)
console.log(kit,pin,sha(text),orig.length,variant.length,batch.length)
const output={pin,blob:sha(text),results:[]}
for(const prompt of [orig,variant].sort((a,b)=>sha(a).localeCompare(sha(b)))){
 const key='docs47-'+sha(prompt).slice(0,18)
 const r={key,control:prompt===orig,rows:[]}
 output.results.push(r)
 console.log(key,r.control)
 if(!family)continue
 const reply=ask(family,key,prompt,{effort:'high'})
 const parsed=parseDocs(reply.response,batch,[...tree.paths()],true)
 r.drops=parsed.drops
 const rules=[]
 for(const d of parsed.drafts){
  const proof=await proveEntry(d.entry,d.support,{tree,check:{projectPath},pinnedPatterns:{structuralFiles:2000}})
  const model={id:reply.model,version:'unknown'}
  const route=routeEntry(proof,{host:'github.com',slug},model)
  const info={text:d.entry.claim,id:d.support.key,quote:proof.quotes?.map(x=>x.quote)}
  r.rows.push(info)
  if('dropped' in route||d.requiresPattern&&!route.proven){info.drop=route.dropped??'needs-proof';continue}
  const {text,kind,anchors}=route.proposal
  rules.push({id:info.id,text,kind,route:route.route,scope:anchors?.scope??[],source:d.support.source,support:info.quote})
 }
 assert.equal(new Set(rules.map(x=>x.id)).size,rules.length)
 if(!rules.length)continue
 const evidence=await collectGateEvidence(tree,rules,[],true)
 evidence.namedInstructionCitations=true
 for(const g of gateBatches(rules,evidence)){
  const q=gatePrompt(g,evidence),k='gate47-'+sha(q).slice(0,18)
  const review=ask(family,k,q,{effort:'high'})
  const {results,missing,unknown}=parseGateWithCounts(review.response,g,evidence)
  assert.equal(missing.length+unknown,0)
  for(const {id,verdict} of results)Object.assign(r.rows.find(a=>a.id===id),{k,verdict})
 }
 console.log(r.rows.length,r.rows.filter(x=>x.verdict==='keep').length)
}
if(family){
 const file=path.resolve(import.meta.dirname,'docs-'+family+'.json')
 if(fs.existsSync(file))assert.deepEqual(JSON.parse(fs.readFileSync(file)),JSON.parse(JSON.stringify(output)))
 else fs.writeFileSync(file,JSON.stringify(output,null,2),{flag:'wx'})
}
