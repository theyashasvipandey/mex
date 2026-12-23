import {read,save,open,folder} from './batch.mjs'
import {spec,replay} from './replay.mjs'
import {sha,system,makePrompt,format,cue} from './runner.mjs'
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
const mainOnly=process.argv[2]==='main'
const groups=mainOnly?['otel','pap','sql']:['otel','pap','sql','cues']
const trials=[],keys=[]
for(const g of groups){
 const m=spec(g)
 const joined=read(g+'-joined.json')
 const {sources,schedule}=m
 for(const [family,plans] of Object.entries(schedule)){
  assert.equal(plans.length,8)
  const observed=[]
  for(const p of plans){
   const d=read(p.fixture)
   const plan=read(folder(p)+'plan.json')
   const answer=read(folder(p)+'receipt.json')
   assert.deepEqual(p,plan)
   assert.equal(p.family,family)
   assert.equal(p.model,family==='claude'?'claude-sonnet-5-5':'gpt-6.2-sol')
   assert.equal(answer.effort,'high')
   assert.equal(answer.exit,0)
   assert.equal(answer.reported,'')
   assert.equal(p.digest,sha(fs.readFileSync(p.fixture)))
   assert.equal(answer.fingerprint,sha(JSON.stringify({plan,system})))
   assert.equal(p.prompt,g==='cues'?[d.task,format].join('\n\n'):makePrompt(d.task))
   assert.ok(answer.events[0].name==='begin'&&answer.events[0].range)
   assert.equal(answer.events[0].card,g==='cues'?(p.arm==='R'?cue:''):d.cards[p.arm])
   assert.deepEqual(answer.events[0].range,sources[d.id].range)
   assert.equal(answer.events.filter(e=>e.card).length,Number(!!answer.events[0].card))
   assert.ok(answer.events.slice(14).every(e=>e.error==='Inspection limit reached. Return final answer.'&&!e.range&&!e.sentSha))
   if(family==='claude')assert.deepEqual(answer.used,[p.model])
   else{
    const acts=answer.activity.map(x=>x[2]).sort()
    assert.deepEqual(acts,answer.events.map(x=>x.name).sort())
   }
   const x=replay(m,p)
   assert.deepEqual(joined.find(v=>v.tag===x.tag),JSON.parse(JSON.stringify(x)))
   assert.equal(x.arm,p.arm)
   assert.equal(x.family,family)
   observed.push(x.id+x.arm)
   keys.push(p.key);trials.push(x)
  }
  const expected=Object.keys(sources).flatMap(id=>[...(g==='cues'?id.startsWith('pap')?'OH':'NR':'ABCD')].map(a=>id+a)).sort()
  assert.deepEqual(observed.sort(),expected)
 }
}
assert.equal(keys.length,new Set(keys).size)
const records=fs.readdirSync('sessions').filter(x=>/^[a-f0-9]{24}$/u.test(x))
if(!mainOnly)assert.deepEqual(keys.sort(),records.sort())
const output={trials:trials.length,receipts:new Set(trials.map(x=>x.hashes.receipt)).size,
 clients:Object.fromEntries(['claude','codex'].map(f=>[f,trials.filter(x=>x.family===f).length])),
 attempted:trials.reduce((n,x)=>n+x.calls,0),permitted:trials.reduce((n,x)=>n+x.admitted,0),
 usefulResults:trials.reduce((n,x)=>n+x.successful,0),
 sessionsOver:trials.filter(x=>x.over).length,exact:trials.filter(x=>x.success).length,strict:trials.filter(x=>x.strict).length}
assert.equal(output.trials,output.receipts)
if(!mainOnly){
 const out=read('results.json')
 for(const [file,hash] of Object.entries(out.hashes))assert.equal(sha(fs.readFileSync(file)),hash,file)
 const text=fs.readFileSync('sessions.csv','utf8').trim().split('\n')
 assert.equal(text.length,65)
 const cols=text.shift().split(',')
 for(const line of text){
  const values=line.split(',')
  assert.equal(values.length,cols.length)
  const x=trials.find(t=>t.tag===values[5])
  assert.ok(x)
  for(const [i,col] of cols.entries())if(!['recovered','group'].includes(col))assert.equal(values[i],String(x[col]??''))
 }
 const stamp={...output,summary:sha(fs.readFileSync('results.json')),table:sha(fs.readFileSync('sessions.csv'))}
 if(!fs.existsSync('verification.json'))save('verification.json',stamp)
 else assert.deepEqual(read('verification.json'),stamp)
}
console.log(output)
