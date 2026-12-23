import { spawn } from 'node:child_process'
import { readFileSync,existsSync } from 'node:fs'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'
const root=resolve(import.meta.dirname,'../..')
const samples=Object.values(Object.groupBy(JSON.parse(readFileSync(resolve(root,'audit/third/eligible.json'))),r=>r.name)).map(rs=>rs[0])
assert.equal(samples.length,11)
const prefix=process.argv[2]
assert.match(prefix,/^loc[0-9]{2}$/)
let errors=0
const worker=async()=>{
 while(samples.length){
 const {kit,pr,set}=samples.shift()
 assert.ok(['dev','v5'].includes(set))
 const tag=prefix+'-'+kit+'-'+pr
 assert.ok(!existsSync(resolve(root,'audit/practice',tag)))
 const p=spawn(process.execPath,['--experimental-transform-types','audit/one-third.mjs','--set',set,'--kit',kit,'--prs',String(pr),'--product','join','--hook','audit/decision2/release.exe','--tag',tag],{cwd:root,windowsHide:true,stdio:['ignore','ignore','pipe']})
 let err=''
 p.stderr.on('data',line=>err=(err+line.toString()).slice(-350))
 const result=await new Promise((ok,bad)=>{p.on('close',ok);p.on('error',bad)})
 console.log(new Date().toISOString(),tag,result,result===0?'':err)
 if(result!==0)errors++
 }
}
await Promise.all([worker(),worker()])
process.exitCode=errors?1:0
