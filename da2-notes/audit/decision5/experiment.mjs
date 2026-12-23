import fs from 'node:fs'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {randomInt,randomBytes} from 'node:crypto'
import {collect,sha,system,makePrompt} from './runner.mjs'
import {tokens} from '../evidence.mjs'
import {materialize} from '../decision1/blind.mjs'
process.chdir(import.meta.dirname)
const [mode,group,family]=process.argv.slice(2)
assert.ok(['screen','test','follow'].includes(group))
const read=f=>JSON.parse(fs.readFileSync(f)),hash=f=>sha(fs.readFileSync(f))
const save=(f,x)=>{if(fs.existsSync(f))assert.deepEqual(read(f),JSON.parse(JSON.stringify(x)));else fs.writeFileSync(f,JSON.stringify(x,null,2),{flag:'wx'})}
const key=()=>group+'-'+randomBytes(9).toString('hex')
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=randomInt(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
const models={codex:'gpt-6.2-sol',claude:'claude-sonnet-5-5'}
const inputs=read('input.json')
const fn=group+'-plan.json',seal=group+'-sealed.json'
if(mode==='freeze'){
 assert.ok(!fs.existsSync(seal))
 fs.mkdirSync('pap',{recursive:true})
 const files=['linked.exe','before.exe','context.mjs','linked.mjs','render.mjs','assemble.mjs','input.json','runner.mjs','service.mjs','cases.mjs','experiment.mjs','grade.py','protocol.md','../decision1/blind.mjs','../evidence.mjs']
 const plan=[]
 if(group!=='screen')files.push(group+'-context.json',group+'-method.md')
 const contexts=group==='screen'?{}:read(group+'-context.json')
 for(const family of Object.keys(models)){
   const list=[]
   for(const t of Object.values(inputs)){
     const {id,screen,control,base,evidence,task}=t
     
     const data=read(id+'.json')
     const [m,n]=data.firstRange,lines=data.files[t.first].split('\n')
     const first=sha(t.first+' lines '+m+'-'+n+' of '+lines.length+'\n'+lines.slice(m-1,n).join('\n')+'\n')
     const arms=group==='screen'?{base:{},quote:{extra:'Earlier review, '+evidence}}:contexts[id]
     for(const [arm,{prefix='',extra='',additional={}}] of Object.entries(arms)){
       const fixture='pap/'+id+arm+'.json'
       assert.ok(Object.keys(additional).every(f=>f.startsWith('.trail/')&&!(f in data.files)))
       save(fixture,{...data,files:{...data.files,...additional}})
       files.push(fixture,id+'.json')
       const prompt=['Project guidance',base,prefix,'Request',makePrompt(task)].filter(Boolean).join('\n\n')
       assert.ok(!/(ghp_[a-z0-9]{28}|github_pat_[a-z0-9_]{28}|sk-(?:ant-|proj-)[a-z0-9_]{24}|BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY)/i.test(prompt+extra))
       list.push({key:key(),id,control,family,model:models[family],arm,prompt,extra,added:tokens(prefix)+tokens(extra),fixture,digest:hash(fixture),first})
     }
   }
   plan.push(...shuffle(list))
 }
 if(group!=='follow')assert.equal(plan.length,group==='screen'?8:32)
 save(fn,{plan,when:new Date().toISOString(),hashes:Object.fromEntries(files.map(f=>[f,hash(f)]))})
 save(seal,hash(fn))
 console.log(group,plan.length,hash(fn))
}else{
 assert.equal(read(seal),hash(fn))
 const {plan,hashes}=read(fn)
 for(const [f,h] of Object.entries(hashes))assert.equal(hash(f),h,f)
 const scores=[]
 for(const p of plan){
  const dir='sessions/'+p.key+'/'
  if(mode==='run'&&p.family===family&&!fs.existsSync(dir)){
   const r=collect(p)
   if(r.exit!==0||!r.response||!r.events.length)throw Error('inspect '+p.key)
  }
  if(mode!=='score'||!fs.existsSync(dir+'receipt.json'))continue
  const r=read(dir+'receipt.json'),d=read(p.fixture)
  assert.deepEqual(read(dir+'plan.json'),p)
  assert.equal(r.fingerprint,sha(JSON.stringify({plan:p,system})))
  assert.deepEqual(r.events,fs.readFileSync(dir+'events.ndjson','utf8').trim().split('\n').map(l=>JSON.parse(l)))
  const first=r.events.find(x=>x.name==='begin'&&!x.error)
  assert.equal(first?.card,p.extra)
  assert.equal(first?.sha,p.first)
  const literal=materialize(d,r),cut=r.response.indexOf('{')
  const row=literal.invalid==='json'&&cut>0&&!r.response.slice(0,cut).includes('}')?materialize(d,{...r,response:r.response.slice(cut)}):literal
  const changed=Object.keys(d.files).filter(f=>row.files[f]!==d.files[f])
  const grade=JSON.parse(execFileSync('python',['-B','grade.py'],{input:JSON.stringify({id:p.id,body:row.files[d.first]}),encoding:'utf8'}))
  const pass=!row.invalid&&changed.length===1&&changed[0]===d.first&&grade.passed
  const u=r.usage
  const x={id:p.id,arm:p.arm,family:p.family,key:p.key,control:p.control,pass,grade,action:row.answer?.action??'invalid',invalid:row.invalid,format:!literal.invalid,changed,reads:row.reads,ms:r.ms,calls:r.events.length,errors:r.events.filter(x=>x.error).length,added:p.added,input:u.input_tokens+(u.cache_creation_input_tokens??0)+(u.cache_read_input_tokens??0),output:u.output_tokens,warning:r.reported}
  scores.push(x)
  console.log(p.id,p.family,p.arm,pass,grade.required,grade.extra,grade.scope,row.invalid??x.action)
 }
 if(mode==='score'){
  console.log(scores.length,'/',plan.length)
  if(scores.length===plan.length)save(group+'-scores.json',scores)
 }
}

