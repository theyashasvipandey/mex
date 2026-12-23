import path from 'node:path'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {parseGateWithCounts} from '../../scratch/join/version5/g31.mjs'
const root=import.meta.dirname
const read=name=>JSON.parse(fs.readFileSync(path.join(root,name+'.json')))
const parse=s=>JSON.parse(s.trim().replace(/^```(?:json)?\s*|\s*```$/g,''))
const exact=(rows,ids)=>assert.deepEqual(rows.map(x=>x.id).sort(),[...ids].sort())
const labels=read('samples').map(x=>x.id)
const data=read('matched')
const res={}
for(const family of ['claude','codex']){
 const get=k=>read(k+'-'+family).response
 const out=res[family]={}
 for(const key of ['truth','coverage']){
  const rows=out[key]=parse(get(key)).results
  exact(rows,read('../blind-c225e2a59363244c3b5f430f/'+key).map(x=>x.id))
  if(key==='coverage')assert.ok(rows.every(x=>x.covers===false&&x.contradicts===false))
  else console.log(family,'overreach',rows.filter(x=>x.grade==='overreach').map(x=>labels.indexOf(x.id)))
 }
 const old=out.old={}
 for(const {key,kind,ids} of read('extra').filter(x=>x.key.startsWith('old-'))){
  const rows=old[key]=parse(get(key))[kind==='covers'?'coverage':'wrong']
  exact(rows,ids)
  if(kind==='covers')assert.ok(rows.every(x=>[...x.rules,...x.contradicts].every(s=>s==='R1')))
  console.log(family,key,rows.length,rows.filter(x=>x.wrong||x.rules?.length||x.contradicts?.length).map(x=>x.id))
 }
 const gate=out.gate={}
 for(const {key,group,kit,i,evidence} of data.tasks){
  if(!fs.existsSync(path.join(root,key+'-'+family+'.json')))continue
  const parsed=parseGateWithCounts(get(key),group,{...evidence,named:new Map(evidence.named)})
  if(parsed.unknown||parsed.missing.length)console.log('protocol',key,parsed.missing,parsed.unknown)
  for(const rule of group){
   const row=gate[rule.id]??={kit,control:kit==='controls',label:kit==='controls'?rule.id:labels.indexOf(rule.id)}
   row[i]=parsed.results.find(x=>x.id===rule.id)?.verdict??'missing'
  }
 }
 const diff=Object.values(gate).filter(r=>r[0]&&r[1]&&r[0]!==r[1])
 console.log(family,'changes',diff.map(r=>r.label+' '+r[0]+' -> '+r[1]).join(', '))
 console.log(family,'control',Object.values(gate).filter(x=>x.control).map(x=>x[1]))
}
if(Object.values(res).every(r=>Object.values(r.gate).every(x=>x[0]&&x[1])&&Object.keys(r.gate).length===34))fs.writeFileSync(path.join(root,'result.json'),JSON.stringify(res,null,2))
