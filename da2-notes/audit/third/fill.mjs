import path from 'node:path'
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {sha} from '../round2/ask.mjs'
import {SETS} from '../../nr/lib/sets.mjs'
import {gradedEntries,evidence} from '../evidence.mjs'
const read=f=>JSON.parse(fs.readFileSync(f))
const dir=import.meta.dirname
const report=read(path.resolve(dir,process.argv[2]||'score.json'))
const packets=[],rows=[],unmatched=[]
for(const [name,replays] of Object.entries(Object.groupBy(report.replays,x=>x.name))){
 const set=name.split('-')[0], kit=name.slice(set.length+1),mod=set==='dev'?'dev':'v5run'
 const {loadGradedRepo}=await import('../../'+mod+'/kit/score/grading-data.mjs')
 const {pairKey,wrongEvidence,WRONG_HEAD,COVERS_HEAD}=await import('../../'+mod+'/kit/score/packets.mjs')
 const {PINNED}=await import('../../'+mod+'/kit/score/lib.mjs')
 const data=loadGradedRepo(kit)
 const f=path.resolve(SETS[set].entries.cur,kit,'entries.json'),es=read(f)
 const entries=gradedEntries(es),full=gradedEntries(es)
 for(const {text,mex} of es)full.get(mex.id).claim=text.trim().replace(/\s+/gu,' ')
 const batches=new Map()
 const bucket=tag=>{
  if(!batches.has(tag))batches.set(tag,{missing:new Map(),comments:new Map()})
  return batches.get(tag)
 }
 for(const r of replays){
  const pr=r.pr
  const record=read(path.resolve(dir,'../practice/h36-'+kit+'-'+pr,pr+'-candidate/trace.json'))
  assert.equal(record.entriesSha,sha(fs.readFileSync(f)))
  const raw=evidence(record,entries),other=evidence(record,full)
  assert.ok(!raw.reason&&!other.reason)
  const events=data.sessions.find(s=>s.pr===pr).events.filter(x=>x.ai==='nonAI')
  const present=new Map()
  for(const [i,o] of raw.occurrences.entries()){
   const extra=other.occurrences[i]
   assert.equal(o.id,extra.id)
   let decision
   if(o.kind!=='early'&&extra.kind!=='early'){
    if(['late','pointer','simulatedFile','correction'].includes(o.kind)||extra.kind==='late')continue
    const source=es.find(x=>x.mex.id===o.id)?.mex
    if(o.kind==='claimOnly'){
     const entry=entries.get(o.id)
     const patched=new Map(entries)
     patched.set(o.id,{...entry,claim:entry.line})
     const where=evidence(record,patched).occurrences[i]?.kind
     if(where==='late')continue
     if(where==='early')decision=entry.label+' '+entry.line
    }
    const prefix='Learned, trial. Recent decision. '
    if(source?.kind==='decision'&&source.source.label?.startsWith(prefix)){
     const heading=source.source.label.slice(prefix.length)
     const body=heading+' — '+source.one_line+' ('+source.source.ref+')'
     const patched=new Map(entries)
     patched.set(o.id,{...entries.get(o.id),claim:body})
     if(evidence(record,patched).occurrences[i]?.kind==='early')decision='[learned, trial] '+body
    }
    if(!decision){unmatched.push({name,pr,...o});continue}
   }
   const {id,label,hash}=entries.get(o.id)
   const {text,mex}=es.find(x=>x.mex.id===id)
   const rendered=decision??(o.kind==='early'?undefined:label+' '+text.trim())
   const digest=rendered?sha(rendered):hash
   const item={id,hash:digest,text:rendered??('' + (mex.scope.every(s=>s==='**')&&!mex.when?.length?'- '+entries.get(id).claim:label+' '+text.trim())),scope:mex.scope}
   assert.equal(sha(item.text),item.hash)
   present.set(digest,{...item,batch:decision?'recent':'primary'})
  }
  for(const item of present.values()){
   const {id,hash}=item
   const flags={}
   for(const family of ['claude','codex']){
    const {wrong,covers}=data.families[family]
    flags[family]={wrong:wrong[hash]?.wrong??null,events:events.map(e=>({id:e.id,...(covers[pairKey(hash,e.hash)]||{})}))}
   }
   rows.push({name,pr,id,hash,flags})
   const w=Object.values(flags).some(x=>x.wrong===null)
   const c=Object.values(flags).some(x=>x.events.some(e=>e.c==null||e.x==null))
   if(w||c){
    const {missing,comments}=bucket(item.batch)
    const seen=missing.get(hash)
    missing.set(hash,{...item,w:w||seen?.w||false,c:c||seen?.c||false})
    if(c)for(const e of events){assert.equal(sha(e.block),e.hash);comments.set(e.id,e.block)}
   }
  }
 }
 if(!batches.size)continue
 const pin=execFileSync('git',['-C',PINNED[kit],'rev-parse','HEAD'],{encoding:'utf8',windowsHide:true}).trim()
 assert.equal(pin,SETS[set].kits[kit].pin)
 for(const {missing,comments} of batches.values()){
 const ordered=[...missing.values()].sort((a,b)=>a.hash.localeCompare(b.hash))
 function add(kind,prompt,map,extra={}){
  assert.ok(prompt.length<62000)
  assert.ok(!/(?:ghp_[a-z0-9]{28}|github_pat_[a-z0-9_]{28}|sk-(?:ant-|proj-)[\w-]{24}|BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY)/i.test(prompt))
  packets.push({name,pin,kind,key:'fill-'+sha(prompt).slice(0,18),prompt,map,...extra})
 }
 const cov=ordered.filter(x=>x.c)
 if(cov.length){
  const a='## List A: rules ('+cov.length+')\n\n'+cov.map((x,i)=>'R'+(i+1)+'. '+x.text.replace(/\r/gu,'')).join('\n\n')
  const b='## List B: maintainer comments ('+comments.size+')\n\n'+[...comments.values()].join('\n')
  add('coverage',COVERS_HEAD+'\n\n'+a+'\n\n'+b,Object.fromEntries(cov.map((v,i)=>['R'+(i+1),v.hash])),{ids:[...comments.keys()]})
 }
 let group=[],len=0
 function emit(){
  if(!group.length)return
  add('wrong',WRONG_HEAD+'\n\n'+group.map((v,i)=>'## W'+(i+1)+'\n\n'+v.text).join('\n\n'),Object.fromEntries(group.map((v,i)=>['W'+(i+1),v.hash])),{files:group.map(x=>x.files)})
  group=[];len=0
 }
 for(const item of ordered.filter(x=>x.w)){
  const ev=wrongEvidence(kit,item)
  if(len+ev.text.length>30000)emit()
  len+=ev.text.length;group.push(ev)
 }
 emit()
 }
}
console.log(JSON.stringify({rows:rows.length,unmatched:unmatched.length,packets:packets.length,chars:packets.reduce((n,x)=>n+x.prompt.length,0),files:[...new Set(packets.flatMap(x=>x.files?.flat()??[]))].slice(0,30)}))
if(process.argv[3]){
 const f=path.resolve(dir,process.argv[3]),obj={packets,rows,unmatched}
 if(fs.existsSync(f))assert.deepEqual(read(f),obj)
 else fs.writeFileSync(f,JSON.stringify(obj,null,2),{flag:'wx'})
}
