// Counterfactual only. Can isolating an HTML list item silently remove an exception?
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {SETS} from '../../nr/lib/sets.mjs'
import {PinnedTree} from '../../scratch/join/version5/g41.mjs'
import {documentCandidates,Reviewers,Gaps} from '../../scratch/join/version5/d47.mjs'
import {unclippedQuote} from '../../scratch/join/version5/items.mjs'
const dir=import.meta.dirname
const read=file=>JSON.parse(fs.readFileSync(path.resolve(dir,file)))
const set=SETS.dev,kit='devicon'
const tree=await PinnedTree.open(path.join(set.clones,kit),set.kits[kit].pin)
const text=await tree.read('CONTRIBUTING.md')
const candidates=documentCandidates({id:'CONTRIBUTING.md',at:'2026-05-01T00:00:00Z'},'doc',text,new Reviewers(),new Gaps())
const rows=[]
const squash=t=>t.trim().replace(/\s+/gu,' ')
for(const family of ['claude','codex']){
 for(const {key,control} of [...read('docs-'+family+'.json').results,...read('docs50-'+family+'.json').results]){
  const {response}=read('../round2/'+key+'-'+family+'.json')
  const docs=JSON.parse(response.trim().replace(/^\x60\x60\x60(?:json)?\s*|\s*\x60\x60\x60$/gu,''))
  for(const x of docs.rules){
   const q=squash(x.quote)
   if(q.split(' ').length>25)continue
   const full=candidates.find(c=>squash(c.text).includes(q))?.text
   if(!full)continue
   const item=[...full.matchAll(/<li>(?:(?!<li>|<\/li>)[\s\S])*<\/li>/giu)].map(m=>m[0]).find(s=>squash(s).includes(q))
   if(!item)continue
   const original=unclippedQuote(q,full),local=unclippedQuote(q,item)
   rows.push({family,key,control,original,local,item,quote:q,text:x.text})
  }
 }
}
const saved=path.join(dir,'items.json')
if(fs.existsSync(saved))assert.deepEqual(read('items.json'),rows)
else fs.writeFileSync(saved,JSON.stringify(rows,null,2),{flag:'wx'})
const recovered=rows.filter(x=>x.local&&!x.original)
console.log(rows.length,recovered.length,new Set(recovered.map(x=>x.quote)).size)
for(const x of [...new Map(recovered.map(x=>[x.quote,x])).values()])console.log(x.text.slice(0,60),' | ',x.quote.slice(0,82))
