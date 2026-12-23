import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import {load,save,digest,sha} from '../outcome-16/grade.mjs'
process.chdir(import.meta.dirname)
const [cmd,host,group,auth]=process.argv.slice(2)
assert(['claude','codex'].includes(host)&&['rep','refrep'].includes(group))
const f='holdout/cases.json'
assert.equal(digest(f),'708d1df6dd9cdd419cd6d8bb492a682dd64503f9d3dddc71363f69396773c0f0')
const dest='sessions/'+group+'-'+host+'.json'
const channel=host==='claude'?'claude-code':host
const messages=(id,arm)=>{if(arm==='plain')return []
 const rows=load(arm+'/results.json').filter(r=>r.id===id&&r.host===channel&&r.role==='prompt')
 assert.equal(rows.length,1);assert(!rows[0].unrecorded?.length)
 return rows[0].body}
const rows=[]
const prior=group==='rep'?[]:load('sessions/rep-'+host+'.json').rows
for(const q of load(f).reverse()){
 const id=q.id
 const arms=group==='rep'?['plain','beta2','delivery']:['reference']
 const idx=Number(id.at(-1))-1
 for(let i=0;i<idx%3;i++)arms.unshift(arms.pop())
 if((idx<3)===(host==='claude'))arms.reverse()
 for(const arm of arms){
  const body=messages(id,arm)
  if(arm==='delivery')assert.deepEqual(body,messages(id,'rc3-live'))
  const advisory=body.map(l=>l.replace(/( *\([^()]*\))+$/,'').trim())
  const signature=sha(JSON.stringify(advisory))
  const prompt=sha(JSON.stringify({task:q.prompt,path:q.f,context:q.prelude,startLine:q.start,source:q.raw,replace:q.before,advisory}))
  const tag='repeat-'+host+'-'+arm+'-'+id
  const match=prior.concat(rows).find(r=>r.id===id&&r.signature===signature&&r.prompt===prompt)?.tag||null
  rows.push({host,id,arm,tag,signature,prompt,match})
 }
}
const plan={host,group,cases:digest(f),runner:digest('client.mjs'),workshop:digest('workshop2.mjs'),script:digest('confirm.mjs'),rows}
if(cmd==='plan'){save(dest,plan);console.log(host,group,rows.length,rows.filter(r=>!r.match).length);process.exit(0)}
assert(cmd==='run'&&auth==='--authorize')
assert.deepEqual(load(dest),plan)
for(const r of rows){
 if(r.match)continue
 const {id,tag,arm}=r
 const receipt=path.join('sessions',tag,'receipt.json')
 if(!fs.existsSync(receipt)){
 const p=spawnSync(process.execPath,['client.mjs',host,tag,id,arm,'--authorize'],{encoding:'utf8',timeout:700000,windowsHide:true})
 console.log(p.stdout?.trim())
 if(p.status!==0){console.error(p.stderr?.slice(-340));process.exit(1)}}
 const c=load(receipt)
 assert(c.ok&&c.prompt===r.prompt)
}
