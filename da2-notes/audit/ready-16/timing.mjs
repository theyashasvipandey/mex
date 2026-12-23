import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import {hookTiming} from '../../join/scripts/gates/hook-timing.mjs'
import {runProcess} from '../../join/scripts/gates/process.mjs'
const root=fileURLToPath(new URL('../../join/',import.meta.url))
const name=process.argv[2]
const options={root,run:async(...args)=>{
 const v=await runProcess(...args)
 if(v.stdout)fs.writeFileSync(name+'-stdout.log',v.stdout,{flag:'wx'})
 if(v.stderr)fs.writeFileSync(name+'-stderr.log',v.stderr,{flag:'wx'})
 return v
}}
const timing=await hookTiming(options)
fs.writeFileSync(name+'.json',JSON.stringify(timing),{flag:'wx'})
console.log(timing)
if(timing.status!=='pass')process.exitCode=1