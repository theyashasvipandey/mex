import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import {knowledgeBench} from '../../join/scripts/gates/knowledge.mjs'
import {replayGate} from '../../join/scripts/gates/replay.mjs'
import {upgradeGate} from '../../join/scripts/gates/upgrade.mjs'
import {callGraphGate} from '../../join/scripts/gates/graph.mjs'
import {sourceState} from '../../join/scripts/gates/runner.mjs'
import assert from 'node:assert/strict'
const root=fileURLToPath(new URL('../../join/',import.meta.url))
assert(!process.env.MEX_HOOK_BINARY)
const [name,go]=process.argv.slice(2)
const out={source:sourceState(root),date:new Date(),platform:process.platform,results:{}}
for(const [id,fn] of Object.entries({knowledgeBench,replayGate,upgradeGate,callGraphGate})){
 const start=Date.now()
 if(id==='callGraphGate')process.env.MEX_HOOK_BINARY=go
 out.results[id]={...await fn({root}),seconds:(Date.now()-start)/1000}
 console.log(id,JSON.stringify(out.results[id]))
 if(out.results[id].status!=='pass')process.exitCode=1
}
fs.writeFileSync(name+'.json',JSON.stringify(out,null,2),{flag:'wx'})