import fs from 'node:fs'
import {spawnSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {load,save,sha,digest} from '../outcome-16/grade.mjs'
process.chdir(import.meta.dirname)
const [op,host,pin,auth]=process.argv.slice(2)
const plan={scorer:digest('score5.py'),script:digest('patch5.mjs'),files:{},rows:[]}
const lock=f=>(plan.files[f]=digest(f),load(f))
assert.equal(digest('rc5.exe'),'9398fda681ac5bed1c3b15018e4b63c679a9534755c685094517738ee4a68798')
for(const wide of [false,true]){
 const src=wide?'extension':'holdout',name=wide?'client-wide.mjs':'client.mjs',mode=wide?'rc5-wide':'rc5-live',workshop=wide?'workshop-wide.mjs':'workshop2.mjs',runner='rc5-'+name
 const client=fs.readFileSync(name,'utf8').replace("'canary','plain'","'"+mode+"','canary','plain'").replace("script:digest('"+name+"')","script:digest('"+runner+"')")
 if(op==='plan')fs.writeFileSync(runner,client,{flag:'wx'})
 assert.equal(digest(runner),sha(client))
 for(const f of [name,runner,workshop,src+'/grade.py'])plan.files[f]=digest(f)
 const cases=lock(src+'/cases.json'), evidence=lock(mode+'/results.json')
 assert.equal(cases.length*4,evidence.length)
 for(const h of ['codex','claude'])for(const cohort of (wide?['additional']:['first','replication'])){
  const arm=wide?'expanded':'delivery'
  const old=lock(wide?'sessions/balanced-'+h+'.json':cohort==='first'?'scores-main-beta2-delivery-reference.json':'scores-rep-refrep.json')
  for(const q of cases){
   const rows=evidence.filter(r=>r.id===q.id&&r.host===(h==='codex'?h:'claude-code')&&r.role==='prompt')
   assert.equal(rows.length,1);assert(!rows[0].unrecorded.length)
   const advisory=rows[0].body.map(l=>l.replace(/( *\([^()]*\))+$/,'').trim())
   const signature=sha(JSON.stringify(advisory))
   const prompt=sha(JSON.stringify({task:q.prompt,path:q.f,context:q.prelude,startLine:q.start,source:q.raw,replace:q.before,advisory}))
   const pool=old.rows.filter(t=>t.host===h&&t.id===q.id&&t.arm!=='fixed')
   const [prev]=pool.filter(t=>t.arm===arm);assert(prev)
   const reuse=pool.find(t=>t.signature===signature&&(!t.prompt||t.prompt===prompt))
   const tag=reuse?(reuse.match||reuse.tag):['rc5',cohort,h,q.id].join('-')
   plan.rows.push({cohort,host:h,id:q.id,mode,runner,workshop,src,signature,prompt,tag,reuse:!!reuse,prior:prev.match||prev.tag})
  }
 }
}
assert.equal(plan.rows.length,38)
const fresh=plan.rows.filter(r=>!r.reuse)
console.log('exact reuses',38-fresh.length,'new sessions',fresh.map(r=>r.tag))
if(op==='plan'){
 save('patch5.json',plan)
 console.log('pin',digest('patch5.json'));process.exit(0)
}
assert.equal(digest('patch5.json'),pin)
assert.deepEqual(load('patch5.json'),plan)
assert(op==='run'&&auth==='--authorize'&&['codex','claude'].includes(host))
for(const r of fresh.filter(t=>t.host===host)){
 const f='sessions/'+r.tag+'/receipt.json'
 if(!fs.existsSync(f)){
  const s=spawnSync(process.execPath,[r.runner,host,r.tag,r.id,r.mode,'--authorize'],{stdio:'inherit',windowsHide:true})
  if(s.status!==0)process.exit(1)
 }
 const rec=load(f)
 assert(rec.ok&&rec.prompt===r.prompt&&rec.server===digest(r.workshop)&&rec.script===digest(r.runner)&&rec.tag===r.tag)
}
