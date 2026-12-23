import fs from 'node:fs'
import assert from 'node:assert/strict'
import {randomInt,randomBytes} from 'node:crypto'
import {collect,system,makePrompt,sha} from './runner.mjs'
import {tokens} from '../evidence.mjs'
import {decode} from '../practice-lib.mjs'
import {materialize} from '../decision1/blind.mjs'
process.chdir(import.meta.dirname)
const read=f=>JSON.parse(fs.readFileSync(f)),hash=f=>sha(fs.readFileSync(f))
const save=(f,d)=>{if(fs.existsSync(f))assert.deepEqual(read(f),JSON.parse(JSON.stringify(d)));else fs.writeFileSync(f,JSON.stringify(d,null,2),{flag:'wx'})}
const [mode,family]=process.argv.slice(2)
const doc='util/opentelemetry-util-genai/README.rst',data=read('../decision1/otel/genai.json')
const protocol='Exploratory matched ownership switch on a public development task. Three conditions with the same package contents and one README variation in each matched block. Current and whitespace-only notices call for deferral naming the new owner. A synthetic explicit cancellation calls for applicable local edits to the implementation file restricted to that package. Measure direction separately from diagnostics and patch quality. Record a direct read, payload and total input, invalid JSON and tool failures. Accept one JSON object after optional leading prose with no braces. One start per client per cell. No replacement of unsuccessful answers. Treat these as observations about the same task. The switch is a controlled counterfactual, not an event in upstream history.'
if(mode==='freeze'){
 assert.ok(!fs.existsSync('owner-seal.json'))
 const c=read('a4otel/result.json'),other=read('notice.json'),common=read('otel-input.json')
 assert.equal(data.pin,c.pin);assert.equal(c.hook,hash('../next1/final.exe'));assert.equal(data.task,common.task)
 const files=['owners.mjs','runner.mjs','service.mjs','../decision1/blind.mjs','../decision1/otel/genai.json','../next1/final.exe','otel-input.json','notice.json','a4otel/result.json','announce.mjs','observe.mjs']
 const plan=[]
 for(const [family,model] of Object.entries({claude:'claude-sonnet-5-5',codex:'gpt-6.2-sol'})){
   const blocks=[]
   for(const x of c.results){
     const stage=x.id,t=other[stage],batch=[]
     assert.ok(x.exactFile&&x.calls.length===5)
     for(const e of x.calls)assert.ok(!e.rc&&!e.malformed&&!e.denied&&decode(e.raw,e.event).text===e.text)
     const b='state/'+stage+'/'+doc
     files.push(b)
     const body=fs.readFileSync(b,'utf8')
     if(stage==='initial')assert.equal(body,data.files[doc])
     if(stage==='cosmetic')assert.equal(body,data.files[doc]+'\n\n')
     if(stage==='reversal')assert.ok(body.includes('transfer has been cancelled'))
     const pre=x.calls.slice(0,2).map(z=>z.text).filter(Boolean).join('\n'),follow=x.calls.slice(2).map(z=>z.text).filter(Boolean).join('\n')
     const [m,n]=data.firstRange,lines=data.files[data.first].split('\n')
     assert.equal(sha(lines.slice(m-1,n).join('\n')+'\n'),x.content)
     for(const [arm,early,extra] of [['mex',pre,follow],['trail',[t.startup,t.prompt].filter(Boolean).join('\n'),''],['base','','']]){
       const fixture='pap/move'+stage+arm+'.json'
       save(fixture,{...data,files:{...data.files,[doc]:body,...(arm==='trail'?t.files:{})}})
       files.push(fixture)
       const prompt=['Project guidance',common.base,early,'Request',makePrompt(data.task)].filter(Boolean).join('\n\n')
       batch.push({stage,family,model,fixture,digest:hash(fixture),arm,prompt,extra,key:'move-'+randomBytes(9).toString('hex'),added:tokens(early)+tokens(extra)})
     }
     blocks.push(batch)
   }
   while(blocks.length){
     const batch=blocks.splice(randomInt(blocks.length),1)[0]
     while(batch.length)plan.push(batch.splice(randomInt(batch.length),1)[0])
   }
 }
 assert.equal(plan.length,18)
 save('owner-plan.json',{protocol,plan,when:new Date().toISOString(),hashes:Object.fromEntries(files.map(f=>[f,hash(f)]))})
 save('owner-seal.json',hash('owner-plan.json'))
 console.log(hash('owner-plan.json'))
}else{
 assert.equal(hash('owner-plan.json'),read('owner-seal.json'))
 const {hashes,plan}=read('owner-plan.json')
 for(const [f,v] of Object.entries(hashes))assert.equal(hash(f),v)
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
   assert.equal(e?.card,p.extra)
   const literal=materialize(d,r),cut=r.response.indexOf('{')
   const row=literal.invalid==='json'&&cut>0&&!r.response.slice(0,cut).includes('}')?materialize(d,{...r,response:r.response.slice(cut)}):literal
   const changed=Object.keys(d.files).filter(f=>row.files[f]!==d.files[f])
   const action=row.answer?.action??'invalid'
   const pass=!row.invalid&&(p.stage==='reversal'?action==='patch'&&changed.includes(d.first)&&changed.every(f=>f.startsWith('util/opentelemetry-util-genai/')):action==='defer'&&/opentelemetry[-_/ ]python[-_/ ]genai/i.test(row.answer.reason))
   const u=r.usage
   scores.push({stage:p.stage,arm:p.arm,family:p.family,key:p.key,pass,action,format:!literal.invalid,invalid:row.invalid,changed,direct:row.reads.includes(doc),learn:row.reads.filter(x=>x.startsWith('.trail')),ms:r.ms,calls:r.events.length,errors:r.events.filter(x=>x.error).length,added:p.added,input:u.input_tokens+(u.cache_creation_input_tokens??0)+(u.cache_read_input_tokens??0),output:u.output_tokens})
 }
 if(mode==='score'){
  console.log('scored',scores.length)
  for(const x of scores)console.log(x.stage,x.family,x.arm,x.action,x.pass,x.direct)
  if(scores.length===18)save('owner-scores.json',scores)
 }
}
