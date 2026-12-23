import {overlayGate} from '../../join/scripts/gates/graph.mjs'
import {runProcess} from '../../join/scripts/gates/process.mjs'
import {fileURLToPath} from 'node:url'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const root=fileURLToPath(new URL('../../join/',import.meta.url))
const start=Date.now()
const result=await overlayGate({root,run:async (cmd,args,opts)=>{
 if(cmd!==process.execPath) return runProcess(cmd,args,opts)
 assert(args[0].endsWith('graph-refresh-replay.mjs')&&opts.timeoutMs===2700000&&args.at(-1)==='--arm=both')
 const res=await runProcess(cmd,args,opts)
 fs.writeFileSync('official-summary.jsonl',res.stdout,{flag:'wx'})
 fs.writeFileSync('official-stderr.log',res.stderr??'',{flag:'wx'})
 return res
}})
const elapsed=(Date.now()-start)/1000
console.log(JSON.stringify({result,elapsed,officialDeadlineSeconds:2700}))
if(result.status!=='pass')process.exitCode=1
