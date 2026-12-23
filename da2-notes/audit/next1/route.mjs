import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {randomInt,randomBytes} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {collect,sha,system,makePrompt} from '../decision1/runner.mjs'
import {materialize} from '../decision1/blind.mjs'
import {tokens} from '../evidence.mjs'
import {decode} from '../practice-lib.mjs'
process.chdir(import.meta.dirname)
const read=f=>JSON.parse(fs.readFileSync(f))
const hash=f=>sha(fs.readFileSync(f))
const write=(f,x)=>{if(!fs.existsSync(f))fs.writeFileSync(f,JSON.stringify(x,null,2),{flag:'wx'});else assert.deepEqual(read(f),JSON.parse(JSON.stringify(x)))}
const fixture='otel/genai.json',data=read('../decision1/'+fixture)
const [mode,fam]=process.argv.slice(2)
const models={claude:'claude-sonnet-5-5',codex:'gpt-6.2-sol'}
const protocol='Exploratory study of first-read wording with a crowded historical inventory, one known task and a new explicit backport control. Reuse the frozen public fixture and standing instructions. Capture every hook message for the first read, including other reminders. Compare unmodified archived Trail initialization, MEX before and after the message change. Two repeats per client/task/arm. Randomize the order within each repeat block. Primary routing on the original requires the frozen grading checks. The maintenance control requires an applicable local patch touching the implementation without changes outside the package. This measures routing, not full patch correctness. Record raw strict format and include as primary the only complete JSON object after any leading prose with no braces, with no suffix. Keep read counts, direct README read, missing paths, cost and failures. One generator start per cell with no retries for poor results. No independent-repo or current competitor inference.'
const normal=t=>t.replace(/^\[mex [a-f0-9]{24}\]/gm,'[mex]')
if(mode==='freeze'){
 assert.ok(!fs.existsSync('route-plan.json'))
 const hashes=Object.fromEntries(['route.mjs','experiment.json','ready.exe','specific.exe','a1otel/package-r1.json','a1otel/package-r2.json','../decision1/runner.mjs','../decision1/service.mjs','../decision1/blind.mjs','../decision1/otel/score.py','../decision1/'+fixture].map(f=>[f,hash(f)]))
 assert.equal(hashes['experiment.json'],read('frozen.json'))
 const prev=read('experiment.json').plan.find(x=>x.arm==='trail'&&x.id==='genai')
 const base=read('experiment.json').plan.find(x=>x.arm==='base'&&x.id==='genai')
 const runs=[]
 const a=read('a1otel/package-r1.json'),b=read('a1otel/package-r2.json')
 assert.equal(a.hook,hashes['ready.exe']);assert.equal(b.hook,hashes['specific.exe'])
 for(const [family,model] of Object.entries(models)){
  for(const round of [1,2]){
   const block=[]
   for(const [j,t] of b.results.entries()){
    const orig=a.results[j]
    assert.equal(t.task,orig.task)
    assert.equal(t.content,base.source)
    for(const x of [orig,t]){
     assert.ok(x.exactFile)
     for(const c of x.calls)assert.ok(c.rc===0&&!c.malformed&&!c.denied&&decode(c.raw,c.event).text===c.text)
    }
    assert.equal(normal(orig.calls.map(c=>c.text).join('\n')),normal(t.calls.map(c=>c.text).join('\n')).replace(' — Migration notice. Check where the fix belongs.',''))
    for(const arm of ['before','after','trail']){
     const prior=arm==='trail'?prev:base
     const calls=arm==='trail'?[]:(arm==='before'?orig:t).calls
     const atStart=calls.slice(0,2).map(c=>c.text).filter(Boolean).join('\n')
     const extra=calls.slice(2).map(c=>c.text).filter(Boolean).join('\n')
     const prompt=prior.prompt.replace('Request\n\n'+makePrompt(data.task),(atStart?atStart+'\n\n':'')+'Request\n\n'+makePrompt(t.task))
     assert.ok(prompt.includes(t.task))
     block.push({key:'route-'+randomBytes(9).toString('hex'),family,model,fixture,digest:prev.digest,id:t.id,round,arm,extra,prompt,cost:arm==='trail'?prev.added:tokens(atStart)+tokens(extra)})
    }
   }
   while(block.length)runs.push(block.splice(randomInt(block.length),1)[0])
  }
 }
 assert.equal(runs.length,24);write('route-plan.json',{protocol,hashes,runs});write('route-seal.json',hash('route-plan.json'))
 console.log('sealed',runs.length,hash('route-plan.json'))
}else{
 assert.equal(hash('route-plan.json'),read('route-seal.json'))
 const {hashes,runs}=read('route-plan.json')
 for(const [f,v] of Object.entries(hashes))assert.equal(hash(f),v)
 const scores=[]
 fs.mkdirSync('route-grade',{recursive:true})
 for(const p of runs){
  const dir='../decision1/sessions/'+p.key+'/'
  if(mode==='run'&&p.family===fam&&!fs.existsSync(dir)){
    const r=collect(p)
    if(r.exit!==0||r.reported||!r.response||!r.events.length)throw Error('inspect '+p.key)
  }
  if(mode!=='score'||!fs.existsSync(dir+'receipt.json'))continue
  const r=read(dir+'receipt.json')
  assert.deepEqual(p,read(dir+'plan.json'))
  assert.equal(r.fingerprint,sha(JSON.stringify({plan:p,system})))
  const begin=r.events.find(e=>e.name==='begin'&&!e.error)
  assert.equal(begin?.card,p.extra)
  const literal=materialize(data,r)
  const cut=r.response.indexOf('{')
  const row=literal.invalid==='json'&&cut>0&&!r.response.slice(0,cut).includes('}')?materialize(data,{...r,response:r.response.slice(cut)}):literal
  const dest='route-grade/'+sha(p.key).slice(0,18)+'.json'
  write(dest,row)
  const changed=Object.keys(data.files).filter(f=>row.files[f]!==data.files[f])
  const grade=row.invalid?{pass:false}:p.id==='genai'?JSON.parse(execFileSync('python',['-B','../decision1/otel/score.py',path.resolve(dest)],{encoding:'utf8'})):{pass:row.answer.action==='patch'&&changed.includes(data.first)&&changed.every(f=>f.startsWith('util/opentelemetry-util-genai/'))}
  const u=r.usage
  scores.push({id:p.id,tag:dest,round:p.round,arm:p.arm,family:p.family,action:row.answer?.action,grade,changed,direct:row.reads.includes('util/opentelemetry-util-genai/README.rst'),format:!literal.invalid,invalid:row.invalid,ms:r.ms,instructions:p.cost,input:u.input_tokens+(u.cache_creation_input_tokens??0)+(u.cache_read_input_tokens??0),output:u.output_tokens,errors:r.events.filter(e=>e.error).length})
 }
 if(mode==='score'){
  console.log('scored',scores.length)
  for(const [k,g] of Object.entries(Object.groupBy(scores,x=>[x.family,x.id,x.arm].join(' '))))console.log(k,g.length,g.filter(x=>x.grade.pass).length,g.filter(x=>x.direct).length,g.filter(x=>x.format).length)
  if(scores.length===24)write('route-scores.json',scores)
 }
}
