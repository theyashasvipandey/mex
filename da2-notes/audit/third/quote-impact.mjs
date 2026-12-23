import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {SETS} from '../../nr/lib/sets.mjs'
import {PinnedTree,docsPrompt,parseDocs,proveEntry,routeEntry as before} from '../../scratch/join/version5/g41.mjs'
import {documentCandidates,Reviewers,Gaps,packDocumentSources} from '../../scratch/join/version5/d47.mjs'
import {routeEntry} from '../../scratch/join/version5/route49.mjs'
import {sha} from '../round2/ask.mjs'
const dir=import.meta.dirname
const read=f=>JSON.parse(fs.readFileSync(path.resolve(dir,f)))
const set=SETS.dev,kit='devicon'
const projectPath=path.join(set.clones,kit),{slug,pin}=set.kits[kit]
const tree=await PinnedTree.open(projectPath,pin)
const text=await tree.read('CONTRIBUTING.md')
const candidates=documentCandidates({id:'CONTRIBUTING.md',at:'2026-05-01T00:00:00Z'},'doc',text,new Reviewers(),new Gaps()).filter(x=>!x.document.consumerUsage)
const [batch]=packDocumentSources(candidates),out=[]
for(const family of ['claude','codex']){
 const base=read('docs-'+family+'.json')
 assert.equal(base.blob,sha(text))
 for(const {control,key,rows} of base.results){
  if(control)assert.equal(key,'docs47-'+sha(docsPrompt(batch)).slice(0,18))
  const {response,model}=read('../round2/'+key+'-'+family+'.json')
  const {drafts}=parseDocs(response,batch,[...tree.paths()],true)
  assert.equal(drafts.length,rows.length)
  const row={family,control,parsed:drafts.length,kept:0,previous:0,current:0,changed:[]}
  for(const d of drafts){
   const proof=await proveEntry(d.entry,d.support,{tree,check:{projectPath},pinnedPatterns:{structuralFiles:2000}})
   const g=rows.find(x=>x.id===d.support.key)
   assert.ok(g)
   const args=[proof,{host:'github.com',slug},{id:model,version:'unknown'}]
   const opts={gateKept:g.verdict==='keep',checkPreferences:true}
   const historical=before(...args,opts),old=routeEntry(...args,{...opts,completeQuotes:false})
   assert.deepEqual(historical,old)
   const now=routeEntry(...args,opts)
   if(g.verdict==='keep')row.kept++
   if(now.status==='active')row.current++
   if(old.status==='active')row.previous++
   if(now.status!==old.status){
    assert.equal(now.status,'proposed')
    assert.equal(now.proposal.source.quote,undefined)
    assert.deepEqual(now.proposal.checks,old.proposal.checks)
    const original=proof.quotes[0].quote
    assert.ok(original.trim().split(/\s+/u).length>25)
    row.changed.push({id:g.id,original,old:old.proposal.source.quote})
   }
  }
  out.push(row)
  console.log(family,control,row.parsed,row.kept,row.previous,row.current)
 }
}
const target=path.resolve(dir,'quote-impact.json')
if(fs.existsSync(target))assert.deepEqual(read(target),out)
else fs.writeFileSync(target,JSON.stringify(out,null,2),{flag:'wx'})
