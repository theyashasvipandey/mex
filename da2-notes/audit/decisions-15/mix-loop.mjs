import {verify,load} from './collect.mjs'
import {run} from './runner.mjs'
import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const jobs=[...load('mix-index.json'),...load('uncut-index.json')]
const [mode='prepare',start='0',step='1']=process.argv.slice(2)
const pending=new Set(['hono','insforge','paparazzi','novu'])
const pause=async()=>new Promise(r=>setTimeout(r,8000))
const until=Date.now()+1000*60*55
while(pending.size){
 assert.ok(Date.now()<until,'time limit: '+[...pending])
 for(const repo of pending){
  const file=(mode==='gate'?'filter-':'mark-')+repo
  if(mode==='prepare'){
   if(!jobs.filter(x=>x.name===repo).every(x=>fs.existsSync('runs/'+x.id+'/receipt.json')))continue
   if(!fs.existsSync(file+'.sha'))execFileSync(process.execPath,['--disable-warning=ExperimentalWarning','--experimental-transform-types','mix-review.mjs',repo],{stdio:'inherit',windowsHide:true})
   verify(file)
  }else{
   if(!fs.existsSync(file+'.sha'))continue
   const arm=verify(file).filter(x=>mode==='gate'||x.family===mode)
   for(let i=+start;i<arm.length;i+=+step){
    console.log(mode,repo,i,arm.length,new Date().toISOString())
    run(arm[i])
   }
  }
  pending.delete(repo)
 }
 if(pending.size)await pause()
}
