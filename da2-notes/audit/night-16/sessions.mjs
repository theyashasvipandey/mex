import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import {load,save,digest,sha} from '../outcome-16/grade.mjs'
process.chdir(import.meta.dirname)
const [cmd,host,group,auth]=process.argv.slice(2)
const file='holdout/cases.json'
assert.equal(digest(file),'708d1df6dd9cdd419cd6d8bb492a682dd64503f9d3dddc71363f69396773c0f0')
assert(['claude','codex'].includes(host)&&['main','delivery','reference','beta2'].includes(group))
const dest=path.join('sessions',group+'-'+host+'.json')
function make(){
 let rows=[]
 for (const q of load(file)){
  const id=q.id
  const arms=group==='main'?['plain','fixed']:[group]
  if((+id.slice(-1)+(host==='codex'?1:0))%2)arms.reverse()
  for (const arm of arms) {
    const byArm=arm==='plain'?[]:load(arm+'/results.json').filter(r=>r.id===id&&r.host===(host==='claude'?'claude-code':'codex')&&r.role==='prompt')
    if(arm!=='plain'){assert.equal(byArm.length,1);assert.equal(byArm[0].unrecorded?.length||0,0)}
    const signature=sha(JSON.stringify(byArm.flatMap(r=>r.body).map(l=>l.replace(/( *\([^()]*\))+$/,'').trim())))
    const tag=host+'-'+arm+'-'+id
    const prior=group==='main'?rows:load(path.join('sessions','main-'+host+'.json')).rows
    const same=prior.find(v=>v.id===id&&signature===v.signature)
    rows.push({host,id,arm,tag,signature,match:same?.tag||null})
  }
 }
 return {host,group,cases:digest(file),runner:digest('client.mjs'),workshop:digest('workshop2.mjs'),script:digest('sessions.mjs'),rows}
}
const plan=make()
if(cmd==='plan'){save(dest,plan);console.log(host,group,'unique',plan.rows.filter(z=>!z.match).length);process.exit(0)}
assert(cmd==='run'&&auth==='--authorize')
assert.deepEqual(load(dest),plan)
for(const r of plan.rows){
 const {tag,id,arm}=r
 const receipt=path.join('sessions',tag,'receipt.json')
 if(r.match)continue
 if(fs.existsSync(receipt)){assert(load(receipt).ok);continue}
 const p=spawnSync(process.execPath,['client.mjs',host,tag,id,arm,'--authorize'],{encoding:'utf8',timeout:700000,windowsHide:true})
 console.log(p.stdout?.trim())
 if(p.status!==0){console.error(p.stderr?.slice(-340));process.exit(1)}
 assert(load(receipt).ok)
}
