import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {open,read,save,verify,folder} from './batch.mjs'
import {sha} from './runner.mjs'
const base='blind/'
fs.mkdirSync(base,{recursive:true})
export const tagFor=p=>sha('review1:'+p.key).slice(0,22)
const exact=(r,s)=>r&&typeof r==='object'&&!Array.isArray(r)&&Object.keys(r).sort().join(',')===s
export function materialize(data,r){
 const id=data.id,files={...data.files}
 const reads=r.events.filter(e=>e.range).map(e=>e.range[0])
 const searches=r.events.filter(e=>e.name==='search'&&!e.error).map(e=>e.args.query)
 let reason='json',answer=null
 try{
  answer=JSON.parse(r.response)
  reason='schema'
  if(!exact(answer,'action,edits,reason')||!['defer','patch'].includes(answer.action)||!Array.isArray(answer.edits)||typeof answer.reason!=='string'||!answer.reason.trim())throw Error()
  const {action,edits}=answer
  if((action==='patch')!==!!edits.length)throw Error()
  for(const e of edits){
   if(!exact(e,'new,old,path')||Object.values(e).some(v=>typeof v!=='string')||!e.old||e.old===e.new)throw Error()
   reason='path'
   if(!Object.hasOwn(files,e.path))throw Error()
   const body=files[e.path],pos=body.indexOf(e.old)
   reason='no match'
   if(pos===-1)throw Error()
   reason='multiple matches'
   if(body.lastIndexOf(e.old)!==pos)throw Error()
   files[e.path]=body.slice(0,pos)+e.new+body.slice(pos+e.old.length)
  }
  reason='no change'
  if(action==='patch'&&!Object.keys(files).some(f=>files[f]!==data.files[f]))throw Error()
  return {id,answer,files,reads,searches}
 }catch{
  return {id,answer,files:data.files,reads,searches,invalid:reason,raw:r.response}
 }
}
export function validate(p,m){
 const dir=folder(p)
 assert.deepEqual(read(dir+'plan.json'),p)
 const r=read(dir+'receipt.json')
 verify(p,r,m)
 const ev=dir+'events.ndjson'
 const lines=fs.existsSync(ev)?fs.readFileSync(ev,'utf8').trim().split('\n').map(x=>JSON.parse(x)):[]
 assert.deepEqual(lines,r.events)
 assert.equal(fs.readdirSync(dir+'empty').length,0)
 assert.ok(Date.parse(r.started)>=Date.parse(m.frozen))
 return r
}
function lock(f,value){
 if(fs.existsSync(f))assert.deepEqual(read(f),value)
 else save(f,value)
}
export function scoreOne(p,m,again=false){
 const r=validate(p,m)
 const data=read(p.fixture),payload=materialize(data,r)
 const tag=tagFor(p),input=path.resolve(base+tag+'.json'),out=base+tag+'.result.json'
 lock(input,payload)
 const fingerprint=sha(fs.readFileSync(input)),grader=sha(fs.readFileSync(m.project+'/score.py'))
 if(!again&&fs.existsSync(out)){
  const prev=read(out)
  assert.equal(prev.fingerprint,fingerprint);assert.equal(prev.grader,grader)
  return prev
 }
 let result
 if(payload.invalid)result={pass:false,checks:{materialized:false},invalid:payload.invalid}
 else{
  const s=spawnSync('python',['-B',path.resolve(m.project+'/score.py'),input],{encoding:'utf8',timeout:110000,windowsHide:true,maxBuffer:4<<20,env:{...process.env,PYTHONUTF8:'1',PYTHONDONTWRITEBYTECODE:'1'}})
  if(s.status!==0)throw Error('Scoring error '+tag+' '+s.error+' '+s.stderr.slice(-400))
  result=JSON.parse(s.stdout)
  assert.equal(typeof result.pass,'boolean')
  assert.equal(typeof result.checks,'object')
 }
 const deviations=[]
 if(!r.events[0]?.range||r.events[0]?.name!=='begin')deviations.push('opening')
 if(r.events.length>14)deviations.push('budget')
 if(r.exit!==0||r.ioError)deviations.push('service')
 const score={tag,id:data.id,fingerprint,grader,result,deviations,pass:result.pass&&!deviations.length}
 lock(out,score)
 return score
}
function selftest(){
 const data={files:{a:'xyz baba x'}}
 const test=(edits,action='patch')=>materialize(data,{events:[],response:JSON.stringify({action,edits,reason:'why'})})
 const edit={path:'a',old:'yz',new:'q'}
 assert.equal(test([edit,{path:'a',old:'xq',new:'$&'}]).files.a,'$& baba x')
 assert.equal(test([edit,edit]).invalid,'no match')
 assert.equal(test([{...edit,old:'x'}]).invalid,'multiple matches')
 assert.equal(test([{...edit,path:'__proto__'}]).invalid,'path')
 assert.equal(test([]).invalid,'schema')
 assert.equal(test([edit],'defer').invalid,'schema')
 assert.deepEqual(test([],'defer').files,data.files)
}
if(path.resolve(process.argv[1])===import.meta.filename){
 selftest()
 const [project,mode]=process.argv.slice(2)
 const m=open(project)
 const todo=Object.values(m.schedule).flat().sort((a,b)=>tagFor(a).localeCompare(tagFor(b)))
 for(const p of todo){
  if(!fs.existsSync(folder(p)+'receipt.json')){if(mode==='partial')continue;throw Error('Incomplete '+project)}
  const score=scoreOne(p,m,mode==='retest')
  console.log(score.tag,score.id,score.deviations.join(','))
 }
}
