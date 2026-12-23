import {DatabaseSync} from 'node:sqlite'
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {sha} from './ask.mjs'
import {SETS} from '../../nr/lib/sets.mjs'
import {PinnedTree,normPrompt,parseNorms,safeRaw} from '../../scratch/join/version5/writer31.mjs'
const root=import.meta.dirname
const read=file=>JSON.parse(fs.readFileSync(path.resolve(root,file+'.json')))
const links=read('../blind-c225e2a59363244c3b5f430f/links')
const samples=read('samples')
const focus=new Set(links.filter(x=>samples.some(s=>s.id===x.id&&s.source==='review')).map(x=>x.entry))
const inputs=[],tasks=[]
for(const kit of ['api-platform','click','insforge','otel-python-contrib','sqlfluff']){
 const set=SETS.dev.kits[kit]?SETS.dev:SETS.v5
 const pin=set.kits[kit].pin
 const tree=await PinnedTree.open(path.resolve(set.clones,kit),pin)
 const paths=[...tree.paths()]
 const db=new DatabaseSync(path.resolve(set.homes,kit,'.mex/record.db'),{readOnly:true})
 const data=db.prepare('select payload,norm_id from learning_observations where forgotten=0 order by id').all()
 db.close()
 const items=[]
 const counts={group:0,trial:0,other:0}
 for(const {payload,norm_id} of data){
  const x=JSON.parse(payload)
  if(x.at>=set.cutoff||!x.pull||![x.quote,x.norm,x.why??''].every(t=>safeRaw(t)!=null))continue
  if(focus.has(norm_id)){items.push(x);counts.group++;continue}
  if(norm_id||x.stated_as_rule||x.response==='disputed'||x.sourceKind!=='review-thread')continue
  const proposal=JSON.stringify({norms:[{scope:x.scope,kind:x.kind,text:x.norm,patternable:false,support:['o1']}]})
  const parse=f=>parseNorms(proposal,[x],[],new Map(),paths,false,true,f).drafts
  if(parse(true).length||parse(false).length){items.push(x);counts.trial++}
  else if(counts.other<6){items.push(x);counts.other++}
 }
 if(items.length===0)continue
 inputs.push({kit,pin,items})
 for(const v31 of [false,true]){
  const prompt=normPrompt(items,[],false,v31)
  assert.ok(prompt.length<80000)
  tasks.push({kit,key:'w31-'+sha(prompt).slice(0,12),v31,prompt})
 }
 console.log(kit,counts,tasks.at(-1).prompt.length)
}
fs.writeFileSync(path.join(root,'fresh.json'),JSON.stringify({inputs,tasks:tasks.sort((a,b)=>a.key.localeCompare(b.key)),
 criteria:'Use same pre-cutoff observations, sorted by production writer. No objections, grade labels, prior definitions or current text during generation. Count exact parse, proof and trial scopes before judging each change. Preserve precise conditions and abstain on one-offs. This is enriched with historical misses. No production recall or cost claims.'}),{flag:'wx'})
