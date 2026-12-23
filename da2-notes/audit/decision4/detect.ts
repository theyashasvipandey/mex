import { titleChangesRule } from '../../join/src/judge/rule-change.ts'
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
const root=path.dirname(new URL(import.meta.url).pathname.replace(/^\/(.:\/)/,'$1'))
const projects=JSON.parse(fs.readFileSync(root+'/titles.json','utf8'))
const all=[],totals=[]
for(const [name,{entries,histories,pairs}] of Object.entries(projects) as any){
 const hist=new Map()
 for(const {pr,base} of pairs)for(const {hash,date,title} of histories[base]){
   const row=hist.get(hash)??{name,hash,date,title,prs:[]}
   row.prs.push(pr)
   hist.set(hash,row)
 }
 let count=0,n=0
 for(const row of hist.values())for(const entry of entries){
  if(Date.parse(row.date)<Date.parse(entry.mex.created+'T00:00:00Z'))continue
  n++
  if(titleChangesRule(entry,row.title)){
   count++
   all.push({...row,id:entry.mex.id,claim:entry.mex.one_line})
  }
 }
 totals.push({name,n,count,unique:hist.size})
}
console.log('total',totals.reduce((s,t)=>s+t.n,0),all.length,totals.reduce((s,t)=>s+t.unique,0))
const f=root+'/hits-'+process.env.RUNLABEL+'.json'
if(fs.existsSync(f))assert.deepEqual(JSON.parse(fs.readFileSync(f,'utf8')),{totals,all});else fs.writeFileSync(f,JSON.stringify({totals,all},null,2),{flag:'wx'})
for(const g of Object.values(Object.groupBy(all,x=>x.hash)))console.log(g.length,g[0].name,g[0].hash.slice(0,6),g[0].title.slice(0,75),g[0].claim.slice(0,50))
