import {registerHooks} from 'node:module'
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {read,load,sha,verify,answer,get} from './collect.mjs'
registerHooks({resolve(specifier,context,next){try{return next(specifier,context)}catch(error){
 if(error.code!=='ERR_MODULE_NOT_FOUND'||!specifier.startsWith('.')||!specifier.endsWith('.js'))throw error
 const src=new URL(specifier.slice(0,-3)+'.ts',context.parentURL)
 if(!fs.existsSync(src))throw error
 return next(src.href,context)
}}})
export const old='../hono-novu-14/candidate/src/learn-deeper/',live='../../join/src/learn-deeper/'
export const names=['hono','novu','insforge','paparazzi']
export async function lib(dir=old){
 const [w,p,route,gate,git]=await Promise.all(['norm-writer','prove','route','norm-gate','git'].map(f=>import(dir+f+'.ts')))
 return {w,p,route,gate,git}
}
export const publicRepo={hono:'honojs/hono',novu:'novuhq/novu',insforge:'InsForge/InsForge',paparazzi:'cashapp/paparazzi'}
export async function prepare(name,imports){
 const {tree:cwd,head,obs}=load(name+'-observations.json')
 const tree=await imports.git.PinnedTree.open(cwd,head)
 assert.ok(tree,name)
 const paths=[...tree.paths()],screen='../hono-novu-14/candidate-'+name+'-claude-code/screenlocal.json'
 const cands=new Map((fs.existsSync(screen)?load(screen).flat():[]).map(x=>[x.id,x]))
 assert.ok(paths.length>0)
 return {name,tree,paths,cands,obs}
}
export function receipt(p){
 const r=get(p)
 assert.equal(r.plan,sha(JSON.stringify(p)))
 assert.equal(r.denials+r.activity.length,0)
 assert.equal(r.exit,0)
 return r
}
export async function inspect(imp,context,arm,writerPlan,parseOptions=[]){
 const {name,tree,paths,cands,obs}=context
 const {w,p,route}=imp
 const inputs=load('assignment.json').filter(x=>x.name===name&&x.arm===arm)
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
 for(const {entry,support,requiresPattern} of drafts){
  const proof=await p.proveEntry(entry,support,contextProof)
  const routed=route.routeEntry(proof,{host:'github.com',slug:publicRepo[name]},{id:'gpt',version:'gpt-6.2-sol'},{checkPreferences:true})
  if(routed.dropped||requiresPattern&&!routed.proven){
    const key=routed.dropped??'needs pattern'
    drops[key]=(drops[key]||0)+1;continue
  }
  const prop=routed.proposal,quotes=proof.quotes.map(c=>c.quote),scope=prop.anchors.scope
  const sources=proof.cluster.observations.map(x=>({id:x.source.id,pr:x.pull,kind:x.sourceKind,q:x.quote}))
  const gate={id:support.key,text:prop.text,kind:prop.kind,route:routed.route,scope,source:support.source,support:quotes}
  out.push({name,arm,gate,action:prop.oneLine,status:prop.status,sources})
 }
 return {name,arm,drops,costs,parsed:chain.length,count:out.length,out}
}
