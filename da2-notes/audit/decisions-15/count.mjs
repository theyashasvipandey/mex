import {verify,load} from './collect.mjs'
import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const plans=['mark-novu','linked-mark','filter-novu','linked-filter','mark-insforge','mark-hono','mark-paparazzi','filter-hono','filter-insforge','filter-paparazzi'].flatMap(verify)
const end=Date.now()+30*60*1000
for(;;){
 const missing=plans.filter(x=>!fs.existsSync('runs/'+x.id+'/receipt.json')).length
 if(!missing)break
 assert.ok(Date.now()<end,'missing '+missing)
 await new Promise(r=>setTimeout(r,12000))
}
for(const [cmd,out] of [['mix-score.mjs','mixed-scores.json'],['linked-score.mjs','linked-scores.json'],['mix-filter.mjs','mixed-gate.json'],['linked-gate.mjs','linked-gated.json']]){
 if(fs.existsSync(out))continue
 const x=execFileSync(process.execPath,['--disable-warning=ExperimentalWarning','--experimental-transform-types',cmd,'save'],{encoding:'utf8',windowsHide:true})
 console.log(cmd,x.split('\n').filter(line=>line&&/^(all |novu |trial )/.test(line)).join('\n'))
 assert.ok(fs.existsSync(out))
}
