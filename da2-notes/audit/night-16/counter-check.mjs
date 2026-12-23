import {fileURLToPath} from 'node:url'
import {join,resolve} from 'node:path'
import fs from 'node:fs'
import {spawnSync} from 'node:child_process'
import {DatabaseSync} from 'node:sqlite'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {from} from './full/source.mjs'
const {openRecord}=await from('record/index')
process.chdir(import.meta.dirname)
const current=resolve('../../join/npm/hook-win32-x64/bin/mex-hook.exe')
const old=resolve('../outcome-16/final.exe')
const digest=p=>createHash('sha256').update(fs.readFileSync(p)).digest('hex')
assert.equal(digest(old),'4696dda85f62151d4f8d05e865080d56a8af6f1a5c5544b5c7881a1e9fd006e5')
const root=resolve('counter-diag')
fs.mkdirSync(root)
const report=[]
for(const [label,binary,keep] of [['package',current,false],['prior',old,false],['prior-warm',old,true],['package-warm',current,true]]){
 const fixture=join(root,label),checkout=join(fixture,'PRIVATE_PATH')
 fs.mkdirSync(checkout,{recursive:true})
 process.env.MEX_HOME=fixture
 const writer=openRecord({projectPath:checkout,isNetwork:()=>false}),hooks=writer.location.hooks
 assert(hooks.toLowerCase().startsWith(root.toLowerCase()))
 writer.close()
 fs.writeFileSync(join(fixture,'.mex/config.json'),JSON.stringify({telemetryNoticeVersion:3}))
 fs.writeFileSync(join(fixture,'package.json'),JSON.stringify({name:'report-chain-fixture',version:'0.9.0-beta.2.1',type:'module'}))
 const env={...process.env,MEX_HOME:fixture,MEX_DEV:'',MEX_TELEMETRY:'1',MEX_OFFLINE:'',DO_NOT_TRACK:'',MEX_BACKGROUND:'0',MEX_INSTALL_AUTO:'0',MEX_SETUP_BACKGROUND_AGENTS:'0'}
 for(const key of ['CI','CONTINUOUS_INTEGRATION','GITHUB_ACTIONS','GITLAB_CI','TF_BUILD','BUILDKITE','CIRCLECI','JENKINS_URL'])env[key]=''
 let reader
 for(let i=0;i<11;i++){
  const start=performance.now()
  const r=spawnSync(binary,['claude-code','SessionStart'],{input:JSON.stringify({session_id:'PRIVATE_SESSION',cwd:checkout}),cwd:fixture,env,encoding:'utf8',timeout:5000,windowsHide:true})
  assert.equal(r.status,0)
  const wall=Math.round(performance.now()-start),msg=JSON.parse(r.stdout)
  const p=join(fixture,'.mex/counters-pending')
  const pending=fs.existsSync(p)?fs.readFileSync(p,'utf8').split('\n').filter(l=>l.includes('hook.calls')).length:0
  if(!reader)reader=new DatabaseSync(hooks,{readOnly:true})
  const total=reader.prepare("SELECT sum(value) AS n FROM counters_go WHERE name='agent:claude-code:hook.calls'").get().n
  report.push({label,attempt:i+1,binary:digest(binary),total,wall,pending,initial:!!msg.hookSpecificOutput})
  if(!keep){reader.close();reader=null}
  if(total!==null)break
 }
 if(reader)reader.close()
 const subset=report.filter(v=>v.label===label)
 console.log(label,subset.map(v=>[v.total,v.pending,v.wall]))
}
fs.writeFileSync('counter-diag/results.json',JSON.stringify(report,null,2),{flag:'wx'})
