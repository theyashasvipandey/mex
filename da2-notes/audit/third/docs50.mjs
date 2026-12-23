import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {SETS} from '../../nr/lib/sets.mjs'
import {PinnedTree,docsPrompt,parseDocs,proveEntry,collectGateEvidence,gateBatches,gatePrompt,parseGateWithCounts} from '../../scratch/join/version5/g41.mjs'
import {documentCandidates,Reviewers,Gaps,packDocumentSources} from '../../scratch/join/version5/d47.mjs'
import {ask,sha} from '../round2/ask.mjs'
import * as updated from '../../scratch/join/version5/docs50.mjs';import {routeEntry} from '../../scratch/join/version5/route49.mjs';const family=process.argv[2]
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
const parts=updated.docsParts(batch,false)
assert.equal(parts.fixed+parts.evidence,orig)
const current=updated.docsPrompt(batch)
assert.ok(current.length<=orig.length&&current.includes('at most 25 words'))
assert.equal(sha(orig).slice(0,18),'77a7eee2f66db7adef')
const output={pin,blob:sha(text),results:[]}
for(const prompt of [current]){
 const key='docs50-'+sha(prompt).slice(0,18)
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
  info.ifKept=route.status;info.published=route.proposal.source.quote;const {text,kind,anchors}=route.proposal
  rules.push({id:info.id,text,kind,route:route.route,scope:anchors?.scope??[],source:d.support.source,support:info.quote})
 }
 assert.equal(new Set(rules.map(x=>x.id)).size,rules.length)
 if(!rules.length)continue
 const evidence=await collectGateEvidence(tree,rules,[],true)
 evidence.namedInstructionCitations=true
 for(const g of gateBatches(rules,evidence)){
  const q=gatePrompt(g,evidence),k='gate50-'+sha(q).slice(0,18)
  const review=ask(family,k,q,{effort:'high'})
  const {results,missing,unknown}=parseGateWithCounts(review.response,g,evidence)
  assert.equal(missing.length+unknown,0)
  for(const {id,verdict} of results)Object.assign(r.rows.find(a=>a.id===id),{k,verdict})
 }
 console.log(r.rows.length,r.rows.filter(x=>x.verdict==='keep').length)
}
if(family){
 const file=path.resolve(import.meta.dirname,'docs50-'+family+'.json')
 if(fs.existsSync(file))assert.deepEqual(JSON.parse(fs.readFileSync(file)),JSON.parse(JSON.stringify(output)))
 else fs.writeFileSync(file,JSON.stringify(output,null,2),{flag:'wx'})
}
