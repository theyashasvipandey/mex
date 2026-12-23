import fs from 'node:fs'
import assert from 'node:assert/strict'
process.chdir(import.meta.dirname)
const data=JSON.parse(fs.readFileSync('audit.json'))
const fix=new Set(data.details.filter(x=>x.hash.startsWith('786e06')).map(x=>x.event))
const all=[]
for(const client of ['claude','codex']){
 const g=Object.groupBy(data.rows.filter(x=>x.family===client),x=>x.name)
 assert.equal(Object.keys(g).length,16)
 for(const [repo,rows] of Object.entries(g)){
   const sum=f=>rows.filter(f).length
   const whatIf=x=>x.trail||(x.name==='v5-sqlfluff'&&fix.has(x.event))
   const M=sum(x=>x.mexEarly),T=sum(x=>x.trail),S=sum(whatIf)
   all.push({grader:client,repo,n:rows.length,defaults:sum(x=>x.base),mex:M,trail:T,originalDifference:M-T,trailSQL:S,sensitivityDifference:M-S,mexAloneSQL:sum(x=>x.mexEarly&&!whatIf(x)),trailAloneSQL:sum(x=>!x.mexEarly&&whatIf(x))})
 }
}
for(const [family,group] of Object.entries(Object.groupBy(all,x=>x.grader)))for(const k of ['originalDifference','sensitivityDifference']){
 const delta=group.map(x=>x[k])
 const macro=100*delta.reduce((t,d,i)=>t+d/group[i].n,0)/group.length
 const split=[1,0,-1].map(s=>delta.filter(d=>Math.sign(d)===s).length)
 const net=delta.reduce((a,b)=>a+b,0)
 const bounds=[net-Math.max(...delta),net-Math.min(...delta)]
 console.log(family,k,{net,split,macro,bounds})
}
const csv=[Object.keys(all[0]),...all.map(x=>Object.values(x))].map(x=>x.join(',')).join('\n')+'\n'
const f='repositories.csv'
if(fs.existsSync(f))assert.equal(fs.readFileSync(f,'utf8'),csv)
else fs.writeFileSync(f,csv,{flag:'wx'})
