import fs from 'node:fs'
import path from 'node:path'
import {spawnSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {open,read,save,folder} from './batch.mjs'
import {openCues} from './cue.mjs'
import {validate,tagFor} from './blind.mjs'
import {sha,system} from './runner.mjs'
const hash=k=>sha(fs.readFileSync(k))
const all=['otel','pap','sql','cues']
export const spec=k=>k==='cues'?openCues():open(k)
export function replay(m,p){
 const r=validate(p,m),d=read(p.fixture)
 const tag=tagFor(p),dir=path.resolve('sessions','replay-'+tag)
 const fresh=!fs.existsSync(dir)
 const fingerprint=hash(folder(p)+'receipt.json')
 if(fresh){
  fs.mkdirSync(dir)
  save(path.join(dir,'plan.json'),p)
  const calls=r.events.map((e,i)=>{
   const args=e.args??(e.name==='read'?{path:'__missing_file__'}:{})
   return JSON.stringify({jsonrpc:'2.0',method:'tools/call',id:i+1,params:{name:e.name,arguments:args}})
  })
  const x=spawnSync(process.execPath,[path.resolve('service.mjs'),dir],{input:calls.join('\n')+'\n',encoding:'utf8',windowsHide:true,timeout:30000,maxBuffer:8<<20})
  assert.equal(x.status,0,x.stderr)
  const responses=x.stdout.trim().split('\n').map(l=>JSON.parse(l))
  assert.equal(responses.length,r.events.length)
  const useful=[]
  for(const [i,row] of responses.entries()){
   const e=r.events[i],content=row.result.content
   assert.equal(row.id,i+1)
   if(e.error){assert.equal(content[0].text,e.error);continue}
   assert.equal(sha(JSON.stringify(content)),e.sentSha)
   const txt=content[0].text
   if(d.id==='genai'&&/opentelemetry-python-genai|Future development will happen there|This package is being migrated/iu.test(txt))useful.push([e.name,e.n])
   if(d.id.startsWith('pap')&&/#2311 review|#2308 review|#2074 merged|#2313 Revert/u.test(txt))useful.push([e.name,e.n])
   if(d.id.startsWith('sql')&&txt.includes('dialect_ansi.py')&&((e.range&&e.range[1]<=2700&&e.range[2]>=2669)||/dialect_ansi\.py:(26[789][0-9]|2700) /u.test(txt)))useful.push([e.name,e.n])
  }
  save(path.join(dir,'record.json'),{fingerprint,useful})
 }
 const {fingerprint:key,useful}=read(path.join(dir,'record.json'))
 assert.equal(key,fingerprint)
 assert.deepEqual(read(path.join(dir,'plan.json')),p)
 const log=fs.readFileSync(path.join(dir,'events.ndjson'),'utf8').trim().split('\n').map(l=>JSON.parse(l))
 const drop=({time,...v})=>v
 assert.deepEqual(log.map(drop),r.events.map(drop))
 assert.ok(r.events.every((e,i)=>e.n===i+1&&(i<14||e.error)))
 assert.equal(r.used?.includes(p.model)??p.family==='codex',true)
 assert.ok(r.exit===0&&r.response&&r.usage&&!r.denials)
 const u=r.usage
 assert.ok(!u.server_tool_use?.web_search_requests&&!u.server_tool_use?.web_fetch_requests)
 const graded=read('blind/'+tag+'.result.json')
 assert.equal(graded.fingerprint,hash('blind/'+tag+'.json'))
 assert.equal(graded.grader,hash(p.fixture.split('/')[0]+'/score.py'))
 const a=read('blind/'+tag+'.json').answer
 const h=hash(folder(p)+'plan.json')
 return {tag,id:d.id,arm:p.arm,family:p.family,model:p.model,post:!!r.events[0]?.card,
  direct:useful.some(x=>x[0]==='read'),searchHit:useful.some(x=>x[0]==='search'),useful,
  calls:r.events.length,admitted:Math.min(14,r.events.length),successful:r.events.filter(x=>!x.error).length,
  over:r.events.length>14,seconds:Math.round(r.ms/1000),start:r.started,
  input:u.input_tokens+(u.cache_read_input_tokens??0)+(u.cache_creation_input_tokens??0),
  cached:u.cached_input_tokens??u.cache_read_input_tokens??0,output:u.output_tokens,action:a?.action??'invalid',
  edits:a?.edits?.length,success:graded.result.pass,strict:graded.pass,deviations:graded.deviations,
  changedGroup:graded.result.group_expression_unchanged===false,visitorChanged:graded.result.visitor_changed,
  functional:graded.result.functional,invalid:graded.result.invalid,error:graded.result.error,
  failed:Object.keys(graded.result.checks).filter(k=>!graded.result.checks[k]),
  hashes:{plan:h,receipt:fingerprint,events:hash(folder(p)+'events.ndjson'),payload:graded.fingerprint,grade:hash('blind/'+tag+'.result.json')}}
}
if(path.resolve(process.argv[1])===import.meta.filename){
 for(const name of process.argv.slice(2).length?process.argv.slice(2):all){
  const m=spec(name),plans=Object.values(m.schedule).flat()
  assert.equal(plans.length,16)
  assert.equal(new Set(plans.map(x=>x.key)).size,16)
  const rows=plans.map(p=>replay(m,p)).sort((a,b)=>[a.family,a.id,a.arm].join('/').localeCompare([b.family,b.id,b.arm].join('/')))
  const file=name+'-joined.json'
  if(fs.existsSync(file))assert.deepEqual(read(file),JSON.parse(JSON.stringify(rows)))
  else save(file,rows)
  for(const x of rows)console.log(x.family,x.id,x.arm,x.tag.slice(0,5),x.success?'pass':'fail',x.over?'over':'',x.calls,x.direct?'read':x.searchHit?'search':'-',x.action,x.error||x.invalid||'')
 }
}
