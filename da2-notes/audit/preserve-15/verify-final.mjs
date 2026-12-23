import {registerHooks} from 'node:module'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'
registerHooks({resolve(specifier,context,next){try{return next(specifier,context)}catch(error){
 if(error.code!=='ERR_MODULE_NOT_FOUND'||!specifier.startsWith('.')||!specifier.endsWith('.js'))throw error
 const src=new URL(specifier.slice(0,-3)+'.ts',context.parentURL)
 if(!fs.existsSync(src))throw error
 return next(src.href,context)
}}})
import path from 'node:path'
const root=import.meta.dirname,src=path.resolve(root,'../../join/src/learn-deeper')
const load=f=>JSON.parse(fs.readFileSync(f,'utf8')), mod=f=>import(pathToFileURL(path.join(src,f+'.ts')).href)
const w=await mod('norm-writer'), git=await mod('git'), {localChoices}=await mod('local-choice'), {routeEntry}=await mod('route')
const sha=s=>'sha256:'+createHash('sha256').update(s).digest('hex')
const result={}
for(const repo of ['hono','novu']){
 const base=path.join(root,'measure/v35-'+repo+'-claude-code'), pre=path.join(root,'measure/inputs-'+repo)
 const audit=kind=>fs.readdirSync(base+'/audit').filter(f=>f.endsWith('-'+kind+'.json')).sort().map(f=>load(base+'/audit/'+f).value)
 const candidates=load(pre+'/prepared.json').candidates, map=new Map(candidates.map(c=>[c.id,c]))
 const res=load(base+'/results.json'), tree=await git.PinnedTree.open(pre+'/tree',res.head), paths=[...tree.paths()]
 const out=result[repo]={batches:0,matched:0,seen:0,exact:0,change:[],gates:0,routed:0,entries:0,status:[],unmatched:[]}
 const entries=new Map()
 for(const name of ['early','window']){
  const inputs=audit('writer-input-'+name), priorList=audit('writer-parsed-'+name)
  const obs=inputs.flatMap(x=>x.batch)
  const choices=name==='window'?await localChoices(obs.filter(x=>!x.normId),map,tree):undefined
  const sources=w.writerSources(obs,map,paths)
  for(const {batch,prior,i} of inputs){
   const reply=audit('save-reply.norm.'+name+'.'+i)[0].value
   const sent=w.normPrompt(batch,prior,false,true,{sources,decisions:true,choices})
   const add='\n\nA cause-commit or revert with no PR can support a single pitfall when its recorded reason identifies a repeatable code mistake. Use kind pitfall and patternable true. Code proof is checked separately.'
   out.batches++
   if([sent,sent+add].some(x=>sha(x)===reply.promptHash))out.matched++
   const record=priorList.find(x=>x.hash===reply.promptHash)??priorList[i]
   const before=record.parsed, after=w.parseNorms(reply.text,batch,prior,map,paths,false,true,true,true,choices,true)
   out.seen+=before.drafts.length
   const same=(l,r)=>{try{assert.deepEqual(l,JSON.parse(JSON.stringify(r)));return true}catch{return false}}
   for(const b of before.drafts){
    const newDraft=after.drafts.find(x=>x.support.key===b.support.key&&x.entry.claim===b.entry.claim)
    if(newDraft&&same(b,newDraft))out.exact++
    else out.change.push({name,i,type:newDraft?'different':'missing',text:b.entry.claim,drops:after.drops,old:before.drops})
   }
   for(const draft of after.drafts)if(!before.drafts.some(x=>x.support.key===draft.support.key&&x.entry.claim===draft.entry.claim))out.change.push({name,i,type:'added',text:draft.entry.claim})
  }
  for(const {queue} of audit('gate-input-'+name))for(const {draft,proof,old} of queue){
   out.gates++
   const route=checkQualifiers=>routeEntry(proof,{host:'github.com',slug:repo==='hono'?'honojs/hono':'novuhq/novu'},draft.model,{gateKept:true,checkPreferences:!old,reviewSources:checkQualifiers?sources:undefined,completeQuotes:true})
   const before=route(false), after=route(true)
   if(!before.proposal)continue
   out.routed++
   const row=res.entries.find(e=>e.one_line===before.proposal.oneLine)
   if(row)entries.set(row.id,row)
   if(after.status!==before.status)out.status.push({name,claim:proof.claim,source:proof.quotes.map(x=>x.quote),before:before.status,after:after.status,stored:row?.status,id:row?.id})
  }
 }
 out.entries=entries.size
 out.unmatched=res.entries.filter(x=>!entries.has(x.id)).map(x=>[x.source.type,x.id,x.one_line.slice(0,28)])
 console.log(repo,JSON.stringify(out).slice(0,1290))
}
fs.writeFileSync(path.join(root,'final-replay2.json'),JSON.stringify(result,null,2))
