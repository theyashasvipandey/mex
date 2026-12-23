import path from 'node:path'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const root=import.meta.dirname
const {table,cases}=JSON.parse(fs.readFileSync(path.join(root,'compared.json')))
let seed=12092026
const random=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const result={}
for(const f of ['claude','codex']){
 const all=cases.filter(x=>x.family===f)
 assert.equal(all.length,712)
 for(const side of ['mex','trail','earlyOnly','trailOnly','base']){
  assert.equal(table[f+' '+side].unknown,0)
  assert.equal(table[f+' '+side].clean,all.filter(x=>x[side]).length)
 }
 const per=Object.fromEntries(Object.entries(Object.groupBy(all,x=>x.name)).map(([name,rows])=>
  [name,{total:rows.length,delta:rows.filter(x=>x.mex).length-rows.filter(x=>x.trail).length}]))
 const groups=Object.values(per)
 const delta=[]
 for(let i=0;i<20000;i++){
  let n=0,d=0
  for(let j=0;j<groups.length;j++){
   const g=groups[Math.floor(random()*groups.length)]
   n+=g.total;d+=g.delta
  }
  delta.push(100*d/n)
 }
 delta.sort((a,b)=>a-b)
 const other=all.filter(x=>x.name!=='dev-devicon')
 const report={projects:groups.length,n:all.length,win:all.filter(x=>x.mex&&!x.trail).length,loss:all.filter(x=>x.trail&&!x.mex).length,deltaPP:100*(table[f+' mex'].clean-table[f+' trail'].clean)/all.length,
  rangePP:[delta[500],delta[19499]],outside:[other.length,other.filter(x=>x.mex).length,other.filter(x=>x.trail).length]}
 console.log(f,report)
 result[f]={...report,per}
}
fs.writeFileSync(path.join(root,'interval.json'),JSON.stringify(result,null,2))
