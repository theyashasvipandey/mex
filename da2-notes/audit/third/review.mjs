import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {SETS} from '../../nr/lib/sets.mjs'
import {sha,ask} from '../round2/ask.mjs'
import {PinnedTree,collectGateEvidence,gateBatches,gatePrompt,parseGateWithCounts} from '../../scratch/join/version5/g40.mjs'
const dir=import.meta.dirname
const read=f=>JSON.parse(fs.readFileSync(path.resolve(dir,f)))
function freeze(file,obj){
 const p=path.resolve(dir,file)
 if(fs.existsSync(p))assert.deepEqual(read(file),JSON.parse(JSON.stringify(obj)))
 else fs.writeFileSync(p,JSON.stringify(obj,null,2),{flag:'wx'})
}
const [mode,family]=process.argv.slice(2)
if(mode==='prepare'){
 const {rows}=read('fill44.json')
 const output=[]
 for(const [name,arr] of Object.entries(Object.groupBy(rows,r=>r.name))){
  const set=name.split('-')[0],kit=name.slice(set.length+1),s=SETS[set]
  const entries=read(path.join(s.entries.cur,kit,'entries.json'))
  const subjects=entries.filter(({mex:e})=>arr.some(y=>y.id===e.id)&&e.source.type==='review'&&!e.source.label?.includes('Recent decision.'))
  const rules=subjects.map(({mex:e,text})=>({id:e.id,kind:e.kind,source:'review',text:text.trim(),scope:e.scope,
    route:e.when?.some(w=>w.type==='hand-in')?'process-rule':e.kind==='decision'?'decision':e.kind==='rule'?'code-rule':e.kind,
    support:[e.source.quote].filter(Boolean)})).sort((x,y)=>sha(x.id).localeCompare(sha(y.id)))
  if(!rules.length)continue
  const pin=s.kits[kit].pin, tree=await PinnedTree.open(path.join(s.clones,kit),pin)
  assert.ok(tree)
  for(const current of [false,true]){
   const e=await collectGateEvidence(tree,rules,[],current)
   e.namedInstructionCitations=true
   for(const batch of gateBatches(rules,e)){
    const prompt=gatePrompt(batch,e)
    assert.ok(prompt.length<100000)
    const key='rev45-'+sha(prompt).slice(0,18)
    output.push({key,prompt,name,current,pin,batch,evidence:{...e,named:[...e.named],guides:[...(e.guides??[])]}})
    console.log(name,current,batch.length,prompt.length,e.guides?.size??0)
   }
  }
 }
 freeze('review.json',output)
}else{
 const tasks=read('review.json')
 assert.ok(['claude','codex'].includes(family))
 const out=[]
 for(const {key,prompt,name,current,batch,evidence} of tasks.sort((a,b)=>a.key.localeCompare(b.key))){
  assert.equal(key,'rev45-'+sha(prompt).slice(0,18))
  const response=ask(family,key,prompt,{effort:'high'})
  const {results,missing,unknown}=parseGateWithCounts(response.response,batch,{...evidence,named:new Map(evidence.named),guides:new Map(evidence.guides)})
  console.log(name,current,batch.length,results.length,missing.length,unknown)
  out.push({name,current,key,results,missing,unknown})
 }
 freeze('review-'+family+'.json',out)
}
