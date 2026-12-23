import fs from 'node:fs'
import path from 'node:path'
import {parseGateWithCounts} from '../../scratch/join/version5/judge31.mjs'
const root=import.meta.dirname
const read=k=>JSON.parse(fs.readFileSync(path.join(root,k+'.json')))
const verified=read('verified')
const {labels}=read('graded')
const changes=[]
for(const family of ['claude','codex'])for(const {kit,prompt,key} of read('scope-'+family).tasks){
 const {proved}=verified.find(r=>r.family===family&&r.v31&&r.kit===kit)
 const sections=prompt.split('\n\n')
 const get=header=>JSON.parse(sections.find(x=>x.startsWith(header+'\n')).split('\n')[1])
 const drafts=get('Drafts for duplicate comparison:').map(x=>({...x,id:proved[Number(x.id.slice(1))-1].rule.id}))
 const earlier=get('Earlier learned entries:')
 const {instructions}=get('Repository evidence (line numbers refer to the pinned revision):')
 const saved=new Map()
 const named=new Map(prompt.split('\n\nTarget rules:\n')[1].split('\n').map((t,i)=>{
   const row=JSON.parse(t)
   return [proved[i].rule.id,(row.named??[]).map(n=>({...n,sites:(n.sites??[]).map(s=>{
      if(typeof s==='string')return saved.get(s)
      const [id,path,lines]=s
      const obj={path,lines:lines.map(([line,text])=>({line,text}))}
      saved.set(id,obj)
      return obj
   })}))]
 }))
 const evidence={drafts,earlier,instructions,defaults:[],named,namedInstructionCitations:true}
 const outcome=parseGateWithCounts(read(key+'-'+family).response,proved.map(r=>r.rule),evidence)
 for(const p of proved){
  const verdict=outcome.results.find(r=>r.id===p.rule.id)?.verdict??'missing'
  if(verdict===p.verdict)continue
  const grades=labels.find(x=>x.kit===kit&&x.family===family&&x.v31&&x.text===p.rule.text)?.grades
  changes.push({family,kit,verdict,prior:p.verdict,grades,text:p.rule.text})
  console.log(family,kit,p.verdict,verdict,grades?.join(','),p.rule.text.slice(0,72))
 }
}
fs.writeFileSync(path.join(root,'scope-changes.json'),JSON.stringify(changes,null,2))
