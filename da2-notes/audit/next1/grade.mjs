import fs from 'node:fs'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {sha,system} from '../decision1/runner.mjs'
import {materialize} from '../decision1/blind.mjs'
process.chdir(import.meta.dirname)
const read=f=>JSON.parse(fs.readFileSync(f))
const hash=f=>sha(fs.readFileSync(f))
const store=(f,x)=>{const b=JSON.stringify(x,null,2)+'\n';if(fs.existsSync(f))assert.equal(sha(b),hash(f));else fs.writeFileSync(f,b,{flag:'wx'})}
assert.equal(hash('experiment.json'),read('frozen.json'))
const {plan,hashes}=read('experiment.json')
for(const [f,v] of Object.entries(hashes))assert.equal(hash(f),v,f)
const list=[]
fs.mkdirSync('blind',{recursive:true})
for(const p of plan){
 const rdir='../decision1/sessions/'+p.key+'/'
 if(!fs.existsSync(rdir+'receipt.json'))continue
 assert.deepEqual(read(rdir+'plan.json'),p)
 const r=read(rdir+'receipt.json'), data=read('../decision1/'+p.fixture)
 assert.equal(r.fingerprint,sha(JSON.stringify({plan:p,system})))
 const events=fs.readFileSync(rdir+'events.ndjson','utf8').trim().split('\n').map(l=>JSON.parse(l))
 assert.deepEqual(events,r.events)
 const b=events.filter(x=>x.name==='begin'&&!x.error)
 if(b.length){
  assert.equal(b[0].card,p.extra)
  const [file,start,last]=b[0].range,lines=data.files[file].split('\n')
  assert.equal(file,data.first)
  const content=lines.slice(start-1,last).join('\n')+'\n'
  assert.equal(sha(content),p.source)
  const text=file+' lines '+start+'-'+last+' of '+lines.length+'\n'+content
  const sent=[{type:'text',text}]
  if(p.extra)sent.push({type:'text',text:'Project context\n'+p.extra})
  assert.equal(b[0].sentSha,sha(JSON.stringify(sent)))
 }
 const tag=sha(p.key).slice(0,18)
 const row=materialize(data,r)
 const f=path.resolve('blind',tag+'.json')
 store(f,row)
 const grade=row.invalid?{pass:false,invalid:row.invalid}:JSON.parse(execFileSync('python',['-B',path.resolve('../decision1',p.proj,'score.py'),f],{encoding:'utf8',maxBuffer:1<<20,timeout:60000}))
 assert.equal(typeof grade.pass,'boolean')
 store('blind/'+tag+'-grade.json',grade)
 const u=r.usage??{}
 const total=(u.input_tokens??0)+(u.cache_read_input_tokens??0)+(u.cache_creation_input_tokens??0)
 const seen=events.filter(e=>e.name==='read'&&e.range).map(e=>e.range[0])
 list.push({tag,family:p.family,id:p.id,arm:p.arm,pass:grade.pass,action:row.answer?.action,invalid:row.invalid,grade,readme:seen.some(x=>x==='util/opentelemetry-util-genai/README.rst'),seen,calls:events.length,errors:events.filter(e=>e.error).length,opened:b.length,first:events[0]?.name,added:p.added,usage:total,out:u.output_tokens,ms:r.ms,denials:r.denials,exit:r.exit,receipt:hash(rdir+'receipt.json')})
}
console.log('scored',list.length,'of',plan.length,'first',list.filter(x=>x.opened===1&&x.first==='begin').length,'invalid',list.filter(x=>x.invalid).length)
for(const [name,arr] of Object.entries(Object.groupBy(list,r=>r.family+' '+r.arm))){
 const sum=k=>arr.reduce((t,r)=>t+Number(r[k]),0)
 console.log(name,arr.length,'success',sum('pass'),'added',sum('added'),'input',sum('usage'),'output',sum('out'),'failed',arr.filter(x=>!x.pass).map(x=>x.id+':'+(x.invalid??Object.keys(x.grade.checks??{}).filter(k=>!x.grade.checks[k]).slice(0,3).join('/'))).join(' '))
}
if(list.length===36)store('grades.json',list)
