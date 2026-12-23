import {read,load,write,verify,answer,get,freeze,shuffle,key,sha} from './collect.mjs'
import {names,lib,prepare,old,live,receipt,publicRepo} from './common.mjs'
import {cases} from './ground.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const writer=[...verify('mixed'),...verify('uncut')]
function stepsFor(name,arm) {
 const all=[...load('mix-index.json'),...load('uncut-index.json')].filter(x=>x.name===name)
 return all.filter(x=>x.arm==='both').map(step=>all.find(x=>x.arm===arm&&x.i===step.i)??step)
}
async function readArm(imp,context,arm,writerPlan,parseOptions=[]){
 const {name,tree,paths,cands,obs}=context
 const {w,p,route}=imp
 const inputs=stepsFor(name,arm)
 const chain=[],drops={},costs=[]
 for(const step of inputs){
  const job=writerPlan.find(y=>y.id===step.id)
  const r=receipt(job);costs.push({id:r.id,family:r.family,ms:r.ms,usage:r.usage})
  const batch=step.ids.map(id=>obs.find(x=>x.id===id))
  const result=w.parseNorms(r.response,batch,[],cands,paths,false,true,true,...parseOptions)
  for(const [k,v] of Object.entries(result.drops))drops[k]=(drops[k]||0)+v
  chain.push(...result.drafts)
 }
 const drafts=[...new Map(chain.map(d=>[d.support.key,d])).values()]
 const out=[],contextProof={tree,check:{projectPath:tree.root},gaps:new Set()}
 for(const {entry,support,requiresPattern,localContext} of drafts){
  const proof=await p.proveEntry(entry,support,contextProof)
  const routed=route.routeEntry(proof,{host:'github.com',slug:publicRepo[name]},{id:'gpt',version:'gpt-6.2-sol'},{checkPreferences:true})
  if(routed.dropped||requiresPattern&&!routed.proven){
    const key=routed.dropped??'needs pattern'
    drops[key]=(drops[key]||0)+1;continue
  }
  const prop=routed.proposal,quotes=proof.quotes.map(c=>c.quote),scope=prop.anchors.scope
  const sources=proof.cluster.observations.map(x=>({id:x.source.id,pr:x.pull,kind:x.sourceKind,q:localContext?quotes[0]:x.quote}))
  const gate={id:support.key,text:prop.text,kind:prop.kind,route:routed.route,scope,source:support.source,support:localContext?[localContext,quotes[0]]:quotes}
  out.push({name,arm,choice:!!localContext,...(localContext?{routed:{proposal:prop,sources:routed.sources,patternCounts:[...routed.patternCounts]}}:{}),gate,action:prop.oneLine,status:prop.status,sources})
 }
 return {name,arm,drops,costs,parsed:chain.length,count:out.length,out}
}
const imp=await lib(),current=await lib(live)
const {localChoices}=await import(live+'local-choice.ts')
const sel=process.argv[2],idx=names.indexOf(sel)
assert.ok(idx>=0)
const context=await prepare(sel,imp)
const both=[]
const scoped=await localChoices(context.obs,context.cands,context.tree)
const raw=await cases(context)
for(const arm of sel==='novu'?['both','engine','uncut','local']:['both','engine']){
 const trial=await readArm(arm==='both'?imp:current,context,arm,writer,
  arm==='both'?[]:[true,arm==='uncut'?scoped:arm==='local'?raw:undefined])
 console.log(sel,arm,trial.parsed,trial.count,trial.drops,trial.out.filter(x=>x.choice).map(x=>x.sources[0].pr))
 both.push(trial)
}
const pool=new Map(),guide=[]
for(const {out} of both)for(const rec of out){
 const {gate:g,sources,action}=rec
 const evidence=sources.map(({id,pr,kind,q})=>{
  const c=context.cands.get(id)
  const compact=s=>(s||'').replace(/\s+/g,' ').trim()
  const whole=compact(c?.text)
  const qn=compact(q),at=whole.indexOf(qn)
  let passage
  if(at>=0&&whole.length>qn.length){
   let start=Math.max(0,at-220)
   passage=(start?'…':'')+whole.slice(start,at+qn.length+290)+(whole.length>at+qn.length+290?'…':'')
  }
  return {pr,kind,path:c?.path,quote:qn,passage}
 })
 const data={project:sel,rule:g.text,scope:g.scope,evidence}
 if(action!==g.text)data.summary=action
 const s=JSON.stringify(data)
 if(!pool.has(s))pool.set(s,{key:key().slice(0,7),...data})
 rec.key=pool.get(s).key
}
const baselineSystem=load('../hono-novu-14/judge/novu.json').plan[0].system
const system=baselineSystem.replace(' Return ONLY',' Also grade R (complete, incomplete, or none) for a concrete replacement: if a cited passage prescribes a specific alternative for the very choice stated by this rule, does the rule name it? Use none if no such clear alternative appears. Return ONLY').replace('fields key, F','fields key, R, F')
assert.ok(system.includes('fields key, R, F'))
const plan=[]
for(const family of ['codex','claude']){
 const cards=shuffle([...pool.values()])
 while(cards.length){
  const pack=[cards.shift()]
  while(cards.length&&pack.length<14&&JSON.stringify([...pack,cards[0]]).length<=25500)pack.push(cards.shift())
  plan.push({id:key(),family,system,input:JSON.stringify(pack)})
 }
}

const name='mark-'+sel
console.log(name,pool.size,'unique')
const content='check-'+sel+'.json'
write(content,both)
freeze(name,plan,[content,'mixed.sha','uncut.sha','mix-review.mjs','common.mjs',...new Set(both.flatMap(z=>z.costs.map(c=>'runs/'+c.id+'/receipt.json')))])
const review=[],index=[]
const earlier=new Map()
for(const trial of both.filter(x=>x.arm!=='local')){
 const rules=trial.out.map(x=>x.gate)
 const digest=sha(JSON.stringify(rules))
 console.log('gate',sel,trial.arm,digest.slice(0,9))
 if(earlier.has(digest)){
  index.push({alias:earlier.get(digest),arm:trial.arm})
  continue
 }
 earlier.set(digest,trial.arm)
 const evidence={...await imp.gate.collectGateEvidence(context.tree,rules,[],true),defaults:[],namedInstructionCitations:true}
 for(const [i,b] of imp.gate.gateBatches(rules,evidence,false,imp.gate.gateRuleLimit(33)).entries()){
  const id=key(),input=imp.gate.gatePrompt(b,evidence,false)
  review.push({id,family:'claude',system:writer[0].system,input})
  index.push({id,arm:trial.arm,i,ids:b.map(x=>x.id),drafts:evidence.drafts,earlier:evidence.earlier,instructions:evidence.instructions})
 }
}
write('filtered-'+sel+'.json',index)
freeze('filter-'+sel,shuffle(review),[content,'filtered-'+sel+'.json',name+'.sha'])
