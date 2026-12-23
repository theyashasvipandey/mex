import {overlayGate} from '../../join/scripts/gates/graph.mjs'
import {runProcess} from '../../join/scripts/gates/process.mjs'
import {fileURLToPath} from 'node:url'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const root=fileURLToPath(new URL('../../join/',import.meta.url))
const start=Date.now()
const result=await overlayGate({root,run:async (cmd,args,opts)=>{
 if(cmd!==process.execPath) return runProcess(cmd,args,opts)
 assert(args[0].endsWith('graph-refresh-replay.mjs')&&opts.timeoutMs===2700000)
 const res=await runProcess(cmd,args,{...opts,timeoutMs:6300000})
 fs.writeFileSync('overlay6-summary.jsonl',res.stdout,{flag:'wx'})
 return res
}})
const elapsed=(Date.now()-start)/1000
console.log(JSON.stringify({functionalOnly:result,elapsed,officialDeadlineSeconds:2700}))
if(result.status!=='pass')process.exitCode=1
