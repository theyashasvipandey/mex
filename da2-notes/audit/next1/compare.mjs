import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {randomInt,randomBytes} from 'node:crypto'
import {collect,sha,system,makePrompt} from '../decision1/runner.mjs'
import {tokens} from '../evidence.mjs'
import {decode} from '../practice-lib.mjs'
const dir=import.meta.dirname
const root=path.resolve(dir,'../decision1')
const rows=[['otel','dev','otel-python-contrib',['genai','http']],['pap','dev','paparazzi',['papcase','papcontrol']],['sql','v5run','sqlfluff',['sqlcase','sqlcontrol']]]
const families={claude:'claude-sonnet-5-5',codex:'gpt-6.2-sol'}
const load=f=>JSON.parse(fs.readFileSync(path.resolve(dir,f)))
const save=(f,x)=>fs.writeFileSync(path.resolve(dir,f),JSON.stringify(x,null,2),{flag:'wx'})
const hash=f=>sha(fs.readFileSync(path.resolve(dir,f)))
const shuffle=arr=>{for(let i=arr.length-1;i>0;i--){let j=randomInt(i+1);[arr[i],arr[j]]=[arr[j],arr[i]]}return arr}
const guards=['PROTOCOL.md','compare.mjs','../decision1/runner.mjs','../decision1/service.mjs','../decision1/blind.mjs','../decision2/ordered.exe','../evidence.mjs']
const [mode,family]=process.argv.slice(2)
if(mode==='freeze'){
 const cases=[]
 for(const [proj,folder,kit,ids] of rows){
   const trace='a1'+proj+'/'+(proj==='sql'?'staged':'result')+'.json'
   const items='../../'+folder+'/kit/score/items-'+kit+'.json'
   guards.push(trace,items,'../decision1/'+proj+'/score.py')
   const t=load(trace),input=load(items).items
   assert.equal(t.hook,hash('../decision2/ordered.exe'))
   const base=input.filter(e=>['base','defaults'].includes(e.arm)),trail=input.filter(e=>e.arm==='trail')
   assert.ok(base.every(x=>x.route==='always'));assert.equal(trail.length,8)
   for(const id of ids){
    const fixture=proj+'/'+id+'.json',g='../decision1/'+fixture
    guards.push(g)
    const data=load(g),row=t.results.find(x=>x.id===id)
    assert.equal(data.pin,t.pin);assert.equal(row.f,data.first);assert.ok(row.exactFile)
    assert.equal(row.calls.length,5)
    for(const c of row.calls){const r=decode(c.raw,c.event);assert.equal(r.text,c.text);assert.ok(!r.malformed&&!c.denied&&c.rc===0)}
    const standing=base.map(x=>x.text).join('\n')
    const texts={base:['',''],trail:[trail.map(x=>x.text).join('\n'),''],mex:[row.calls.slice(0,2).map(c=>c.text).filter(Boolean).join('\n'),row.calls.slice(2).map(c=>c.text).filter(Boolean).join('\n')]}
    const conditions={}
    for(const [arm,[early,extra]] of Object.entries(texts)){
     const prompt=['Project guidance',standing,early,'Request',makePrompt(data.task)].filter(Boolean).join('\n\n')
     if(/(ghp_[a-z0-9]{28}|github_pat_[a-z0-9_]{28}|sk-(?:ant-|proj-)[\w-]{24}|BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY)/i.test(prompt+extra))throw Error('unsafe text')
     conditions[arm]={arm,prompt,extra,added:tokens(early)+tokens(extra)}
    }
    cases.push({fixture,proj,id,conditions,digest:hash(g),source:row.content})
   }
 }
 const plan=[]
 for(const [family,model] of Object.entries(families)){
  const arms=shuffle(['mex','base','trail'])
  const order=shuffle([...cases])
  for(let round=0;round<3;round++)for(const [idx,x] of order.entries()){
   const {conditions,...rest}=x,arm=arms[(idx+round)%3]
   plan.push({...rest,...conditions[arm],family,model,key:'next-'+randomBytes(10).toString('hex')})
  }
 }
 const out={start:new Date().toISOString(),hashes:Object.fromEntries(guards.map(f=>[f,hash(f)])),plan}
 assert.equal(out.plan.length,36)
 save('experiment.json',out)
 save('frozen.json',hash('experiment.json'))
 console.log(out.plan.length,hash('experiment.json'))
}else if (mode==='run'){
 assert.equal(hash('experiment.json'),load('frozen.json'))
 const {plan,hashes}=load('experiment.json')
 assert.ok(Object.hasOwn(families,family))
 for(const [f,v] of Object.entries(hashes))assert.equal(hash(f),v,f)
 for (const p of plan.filter(x=>x.family===family)){
  const dir=path.join(root,'sessions',p.key)
  if(fs.existsSync(dir)){const r=load(path.join(dir,'receipt.json'));assert.equal(r.fingerprint,sha(JSON.stringify({plan:p,system})));assert.ok(r.response&&r.events.length);continue}
  const r=collect(p)
  if(r.exit!==0||r.reported||!r.response||!r.events.length)throw Error('inspect failed session '+p.key)
 }
}else throw Error('use freeze or run')
