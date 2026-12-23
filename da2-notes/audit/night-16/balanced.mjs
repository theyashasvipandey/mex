import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import {load,save,digest,sha} from '../outcome-16/grade.mjs'
process.chdir(import.meta.dirname)
const [cmd,host,pin,auth]=process.argv.slice(2)
assert(['claude','codex'].includes(host))
assert.equal(digest('wave2/pins.json'),pin)
for (const [f,h] of Object.entries(load('wave2/pins.json')))assert.equal(digest(f),h)
const source='extension/cases.json',tasks=load(source)
const dest='sessions/balanced-'+host+'.json'
const masked=(id,arm)=>host==='claude'&&arm==='expansion-beta'&&['h09','h10'].includes(id)
const orig=load('sessions/wide-'+host+'.json')
const correction=load('wave2/correction.json')
for(const [f,h] of Object.entries(correction))assert.equal(digest(f),h)
const treatments=['plain','expansion-beta','expanded','expansion-reference']
const channel=host==='claude'?'claude-code':'codex'
const rows=[]
const orders=[[0,1,3,2],[1,2,0,3],[2,3,1,0],[3,0,2,1]]
const arms=treatments.slice(1).map(t=>[t,digest(t+'/results.json')])
for(const [i,q] of tasks.entries()){
 const id=q.id
 assert(/^h(?:0[7-9]|1[0-9])$/.test(id))
 const order=orders[(i+(host==='codex'?2:0))%4]
 for(const k of order){
  const arm=treatments[k]
  const results=arm==='plain'?[]:load((masked(id,arm)?'expansion-masked':arm)+'/results.json').filter(r=>r.id===id&&r.host===channel&&r.role==='prompt')
  if(k){assert.equal(results.length,1);assert(!results[0].unrecorded?.length)}
  const advisory=results.flatMap(r=>r.body).map(l=>l.replace(/( *\([^()]*\))+$/,'').trim())
  const signature=sha(JSON.stringify(advisory))
  const prompt=sha(JSON.stringify({task:q.prompt,path:q.f,context:q.prelude,startLine:q.start,source:q.raw,replace:q.before,advisory}))
  const tag=(masked(id,arm)?'clean-':'wide-')+host+'-'+arm+'-'+id
  const match=rows.find(r=>r.id===id&&r.signature===signature&&r.prompt===prompt)?.tag||null
  const old=orig.rows[rows.length]
  assert.equal(old.id,id);assert.equal(old.arm,arm);assert.equal(old.match,match)
  if(masked(id,arm)){
    assert(!match);assert.notEqual(old.signature,signature)
    assert.equal(prompt,id==='h09'?'7182634ba32624a57cbe83e4e85d4d9806532644ab0e2841decd6eaf3189df93':'0f64b8c0c17fc5afe7d30db8a5cf1a14ca40d4f8d78becbda44c14d682a2dc67')
    assert(!fs.existsSync(path.join('sessions',old.tag,'receipt.json')))
  }else assert.deepEqual(old,{host,id,arm,tag,signature,prompt,match})
  rows.push({host,id,arm,tag,signature,prompt,match})
 }
}
const plan={host,group:'wide',cases:digest(source),runner:digest('client-wide.mjs'),workshop:digest('workshop-wide.mjs'),script:digest('balanced.mjs'),correction,arms,rows}
if(cmd==='plan'){save(dest,plan);console.log(host,rows.length,rows.filter(r=>!r.match).length);process.exit(0)}
assert(cmd==='run'&&auth==='--authorize')
assert.deepEqual(load(dest),plan)
for(const r of rows){
 if(r.match)continue
 const {id,tag,arm}=r
 const receipt=path.join('sessions',tag,'receipt.json')
 if(!fs.existsSync(receipt)){
 const p=spawnSync(process.execPath,[masked(id,arm)?'masked-client.mjs':'client-wide.mjs',host,tag,id,arm,'--authorize'],{encoding:'utf8',timeout:700000,windowsHide:true})
 console.log(p.stdout?.trim())
 if(p.status!==0){console.error(p.stderr?.slice(-340));process.exit(1)}}
 const c=load(receipt)
 assert(c.ok&&c.prompt===r.prompt)
}
