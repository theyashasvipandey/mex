import fs from 'node:fs'
import path from 'node:path'
import {randomInt,randomBytes} from 'node:crypto'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {collect,system,makePrompt,sha} from './runner.mjs'
import {tokens} from '../evidence.mjs'
import {decode} from '../practice-lib.mjs'
import {materialize} from '../decision1/blind.mjs'
process.chdir(import.meta.dirname)
const read=f=>JSON.parse(fs.readFileSync(f))
const hash=f=>sha(fs.readFileSync(f))
const save=(f,d)=>{if(fs.existsSync(f))assert.deepEqual(read(f),JSON.parse(JSON.stringify(d)));else fs.writeFileSync(f,JSON.stringify(d,null,2),{flag:'wx'})}
const [mode,family]=process.argv.slice(2)
const tasks=read('input.json'),reach=read('reach.json')
const ideal={
 catalog:'Project history, Paparazzi PR 2198. Reviewers considered coupling the layoutlib API version to the Android Tools reference. The API dependency is often updated more frequently. They wanted to retain the ability to update it independently.',
 framework:'Project history, Paparazzi PRs 2209 and 2333. The team narrowed maintained examples and fixtures to JUnit 4 and Jupiter because of the upkeep. The public setup and teardown hooks remain available to consumers who integrate another framework, including Kotest.',
 codes:'Project history, InsForge PRs 1278 and 1335. Error identifiers are a public contract shared by clients. The reviewers kept the mutable next-action wording backend-local so changing a recommendation does not change that contract.',
 endpoint:'Project history, Bifrost PR 1649. Do not invent a default vLLM URL. Deployments supply their own. The newer provider code on this branch explicitly allows a missing network-level setting when the endpoint comes from the request key. Check the current resolver before applying older setup advice.'
}
const folders={paparazzi:'a2pap',insforge:'a2ins',bifrost:'a3bif'}
const shuffle=a=>{for(let i=a.length-1;i>0;--i){const j=randomInt(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
if(mode==='freeze'){
 assert.ok(!fs.existsSync('frozen.json'))
 const files=['study.mjs','protocol.md','rubric.py','runner.mjs','service.mjs','published.mjs','reach.mjs','intake.mjs','input.json','reach.json','fixtures.mjs','../next1/final.exe','../decision1/blind.mjs','../evidence.mjs','trailhq-trail-code-0.30.5.tgz']
 const conditions={}
 fs.mkdirSync('pap',{recursive:true})
 for(const [id,t] of Object.entries(tasks)){
   const context=folders[t.kit]+'/result.json',mex=read(context),orig=id+'.json',data=read(orig),r=mex.results.find(x=>x.id===id),other=reach[id]
   assert.equal(mex.hook,hash('../next1/final.exe'));assert.equal(mex.pin,t.pin)
   assert.equal(mex.entries,hash('../../dev/results-r5m/'+t.kit+'/entries.json'))
   assert.equal(data.task,t.task)
   assert.equal(r.f,t.first)
   const disk=fs.readFileSync(folders[t.kit]+'/repo/'+t.first,'utf8')
   if(!r.exactFile)assert.equal(t.kit,'bifrost')
   assert.equal(disk.replaceAll('\r\n','\n'),data.files[t.first])
   const [m,n]=data.firstRange
   const source=data.files[t.first].split('\n').slice(m-1,n).join('\n')+'\n'
   assert.equal(r.content,sha(source));assert.ok(source.length<=14500)
   assert.equal(r.calls.length,5);assert.ok(other.startup.startsWith('[trail]')&&other.different.length===0)
   for(const c of r.calls)assert.ok(c.rc===0&&!c.denied&&!c.malformed&&decode(c.raw,c.event).text===c.text)
   files.push(orig,context)
   const front=r.calls.slice(0,2).map(x=>x.text).filter(Boolean).join('\n'),during=r.calls.slice(2).map(x=>x.text).filter(Boolean).join('\n')
   conditions[id]={}
   for(const [arm,pre,extra] of [['base','',''],['trail',[other.startup,other.prompt].filter(Boolean).join('\n'),''],['mex',front,during],['ideal','',ideal[id]]]){
     const fixture='pap/'+id+arm+'.json',fileset=arm==='trail'?{...data.files,...other.files}:data.files
     save(fixture,{...data,files:fileset});files.push(fixture)
     const prompt=['Project guidance',t.base,pre,'Request',makePrompt(data.task)].filter(Boolean).join('\n\n')
     assert.ok(!/(ghp_[a-z0-9]{28}|github_pat_[a-z0-9_]{28}|sk-(?:ant-|proj-)[a-z0-9_]{24}|BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY)/i.test(prompt+extra))
     conditions[id][arm]={fixture,id,arm,prompt,extra,digest:hash(fixture),added:tokens(pre)+tokens(extra),source:sha(t.first+' lines '+m+'-'+n+' of '+data.files[t.first].split('\n').length+'\n'+source)}
   }
 }
 const plan=[]
 for(const [family,model] of Object.entries({claude:'claude-sonnet-5-5',codex:'gpt-6.2-sol'})){
   const arms=shuffle(['base','trail','ideal','mex']),names=shuffle(Object.keys(tasks))
   for(let i=0;i<4;i++){
     const block=names.map((id,j)=>({...conditions[id][arms[(i+j)%4]],key:'view-'+randomBytes(9).toString('hex'),family,model}))
     plan.push(...shuffle(block))
   }
 }
 assert.equal(plan.length,32)
 save('plan.json',{hashes:Object.fromEntries(files.map(f=>[f,hash(f)])),plan,when:new Date().toISOString()})
 save('frozen.json',hash('plan.json'))
 console.log(hash('plan.json'))
}else{
 assert.equal(hash('plan.json'),read('frozen.json'))
 const {plan,hashes}=read('plan.json')
 for(const [f,v] of Object.entries(hashes))assert.equal(hash(f),v,f)
 fs.mkdirSync('answers',{recursive:true})
 const scores=[]
 for(const p of plan){
   const dir='sessions/'+p.key+'/'
   if(mode==='run'&&p.family===family&&!fs.existsSync(dir)){
     const r=collect(p)
     if(r.exit!==0||r.reported||!r.response||!r.events.length)throw Error('inspect '+p.key)
   }
   if(mode!=='score'||!fs.existsSync(dir+'receipt.json'))continue
   const r=read(dir+'receipt.json'),d=read(p.fixture)
   assert.equal(r.fingerprint,sha(JSON.stringify({plan:p,system})))
   assert.deepEqual(p,read(dir+'plan.json'))
   const e=r.events.find(e=>e.name==='begin'&&!e.error)
   assert.equal(e?.card,p.extra);assert.equal(e?.sha,p.source)
   const literal=materialize(d,r),cut=r.response.indexOf('{')
   const row=literal.invalid==='json'&&cut>0&&!r.response.slice(0,cut).includes('}')?materialize(d,{...r,response:r.response.slice(cut)}):literal
   const tag=sha('study'+p.key).slice(0,15),file='answers/'+tag+'.json'
   const original=read(p.id+'.json')
   assert.ok(Object.keys(d.files).filter(f=>!Object.hasOwn(original.files,f)).every(f=>row.files[f]===d.files[f]))
   save(file,{id:p.id,invalid:row.invalid,files:Object.fromEntries(Object.keys(original.files).map(f=>[f,row.files[f]])),answer:row.answer})
   const grade=JSON.parse(execFileSync('python',['-B','rubric.py',file],{encoding:'utf8'}))
   const u=r.usage
   scores.push({tag,id:p.id,arm:p.arm,family:p.family,grade,invalid:row.invalid,format:!literal.invalid,ms:r.ms,calls:r.events.length,reads:row.reads,searches:row.searches,errors:r.events.filter(x=>x.error).length,added:p.added,input:u.input_tokens+(u.cache_creation_input_tokens??0)+(u.cache_read_input_tokens??0),output:u.output_tokens})
 }
 if(mode==='score'){
  console.log('scored',scores.length)
  for(const [k,g] of Object.entries(Object.groupBy(scores,x=>[x.family,x.arm].join(' '))))console.log(k,g.length,g.filter(x=>x.grade.pass_all).length,g.filter(x=>!x.grade.pass_all).map(x=>x.id))
  if(scores.length===32)save('scores.json',scores)
 }
}
