import {old,lib,prepare,names} from './common.mjs'
import {load,read,sha,freeze,verify,write,shuffle,key} from './collect.mjs'
const imp=await lib()
const {isProductionPath}=await import(old+'production-path.ts')
const {safeRaw,safePath}=await import(old+'harvest/evidence.ts')
const {findQuote}=await import(old+'triage.ts')
const matches=(text,term)=>new RegExp("(?<![\\w$])"+term.replace(/[.$]/gu,'\\$&')+"(?![\\w$])","u").test(text)
export async function cases({tree,paths,cands,obs}){
 const choices=new Map()
 const ids=new Set(paths)
 for(const x of obs){
  if(x.sourceKind!=='pr-text'||x.stated_as_rule||!x.pull||x.response==='disputed'||x.scope==='repo'||x.kind==='process'||!x.source.node)continue
  const c=cands.get(x.source.id)
  if(!c||c.kind!=='pr-text'||c.prState!=='merged'||c.pull!==x.pull||!c.nodeIds.includes(x.source.node)||c.hash!==x.source.hash||c.link!==x.source.link||c.lines?.length!==1||c.lines[0].role!=='maintainer (PR author)'||c.lines[0].id!==x.source.node||c.lines[0].text!==c.text||c.prText!==c.text||safeRaw(c.text)!==c.text||!findQuote(c.text,x.quote,true)||Buffer.byteLength(c.text)>1650)continue
  const terms=[...new Set([...c.text.matchAll(/\x60([a-zA-Z_][\w.]*(?:\(\))?)\x60/gu)].map(m=>m[1].replace(/\(\)$/u,'')).filter(s=>s.length>=4&&s.length<=64&&matches(x.norm,s)))]
  if(terms.length<2||!terms.some(t=>/[a-z][A-Z]|_\w/u.test(t)))continue
  const files=c.changedPaths?.filter(f=>ids.has(f)&&safePath(f)&&isProductionPath(f)&&x.scope.some(s=>s===f||f.startsWith(s.replace(/\/$/u,'')+'/')))??[]
  if(!files.length||files.length>16)continue
  const blobs=await tree.readMany(files)
  const sites=files.map((file,i)=>({file,terms:terms.filter(t=>blobs[i]&&blobs[i].length<=96000&&matches(blobs[i],t))})).filter(z=>z.terms.length>=2&&z.terms.some(t=>/[a-z][A-Z]|_\w/u.test(t)))
  if(!sites.length||sites.length>8)continue
  choices.set(x.id,{text:c.text,sites})
 }
 return choices
}
if(process.argv[2]==='init'){
 const plan=[],records=[],files=['ground.mjs','ground-protocol.md','decision-ask.txt','writer.sha']
 const system=verify('writer')[0].system
 for(const name of ['hono','novu']){
  files.push('../hono-novu-14/candidate-'+name+'-claude-code/screenlocal.json')
  const context=await prepare(name,imp)
  const map=await cases(context)
  console.log(name,[...map].map(([id,v])=>[context.obs.find(x=>x.id===id).pull,v.sites.length]))
  if(!map.size)continue
  const items=context.obs.filter(x=>map.has(x.id)).sort((a,b)=>a.at.localeCompare(b.at)||a.id.localeCompare(b.id))
  const {fixed,evidence}=imp.w.normParts(items,[],false,true)
  const rows=evidence.split('\n').map((line,i)=>JSON.stringify({...JSON.parse(line),local:map.get(items[i].id)}))
  const input=fixed+read('decision-ask.txt').trim()+'\n'+rows.join('\n')
  for(const family of ['codex','claude']){
    const id=key()
    records.push({id,name,family,ids:items.map(x=>x.id)})
    plan.push({id,family,system,input})
  }
 }
 write('ground-assign.json',records)
 freeze('grounds',shuffle(plan),[...files,'ground-assign.json'])
}
