import runner, {execFileSync as run} from 'node:child_process'
import {syncBuiltinESMExports} from 'node:module'
import {mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const base=resolve('..','audit','decision5','slow-'+process.env.RUNLABEL)
mkdirSync(base)
const actual=runner.execFileSync
const exec=(...args:string[])=>String(actual('git',['-C',base,...args],{encoding:'utf8',windowsHide:true})).trim()
exec('init','-q','-b','main')
exec('-c','user.name=local test','-c','user.email=local@example.invalid','-c','commit.gpgsign=false','commit','-qm','seed','--allow-empty')
let calls=0
const timeouts:number[]=[]
const branch='codex/write-recovery'
runner.execFileSync=((file:string,args:string[],options:any)=>{
 if(file!=='git'||!args.includes(base)||!args.includes('branch'))return actual(file,args,options)
 calls++
 timeouts.push(options.timeout)
 const result=actual(file,args,options)
 if(calls===1)throw Object.assign(new Error('simulated timeout after write'),{code:'ETIMEDOUT',signal:'SIGTERM',status:null,stderr:''})
 return result
}) as any
syncBuiltinESMExports()
let report
try{
 const {git}=await import('../../join/src/knowledge/share-plan.ts')
 try{git(base,'branch',branch,'HEAD')}catch(e:any){report={code:e.code,message:e.message}}
}finally{runner.execFileSync=actual;syncBuiltinESMExports()}
const written=exec('rev-parse','refs/heads/'+branch)===exec('rev-parse','HEAD')
console.log(JSON.stringify({written,calls,timeouts,report}))
assert.equal(written,true)
if(process.env.RUNLABEL==='original'){assert.equal(calls,2);assert.match(report.message,/already exists/)}
else {assert.equal(calls,1);assert.equal(report.code,'GIT_SLOW');assert.deepEqual(timeouts,[10000])}
