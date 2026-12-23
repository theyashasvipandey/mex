import fs from 'node:fs'
import path from 'node:path'
import {randomBytes,randomInt} from 'node:crypto'
import assert from 'node:assert/strict'
import {open,read,save,folder,verify,take} from './batch.mjs'
import {system,sha,cue,format,makePrompt} from './runner.mjs'
import {materialize,validate,tagFor} from './blind.mjs'
import {spawnSync} from 'node:child_process'
const filename='frozen/cues.json'
const hash=f=>sha(fs.readFileSync(f))
const hist='history/reviews.txt'
const makeCard=(d,source)=>{
 const [file,start,end]=source.range
 const lines=d.files[file].split('\n')
 const text=file+' lines '+start+'-'+end+' of '+lines.length+'\n'+lines.slice(start-1,end).join('\n')+'\n'
 assert.equal(sha(text),source.opening)
 return sha(JSON.stringify([{type:'text',text},{type:'text',text:'Project context\n'+cue}]))
}
const proj=p=>p.fixture.split('/')[0]
function freeze(){
 const schedule={claude:[],codex:[]},cards={},sources={},hashes={}
 for(const f of ['cue.mjs','CUES.md','blind.mjs','frozen/otel.json','frozen/pap.json'])hashes[f]=hash(f)
 for(const project of ['otel','pap']){
  const m=open(project)
  for(const [id,src] of Object.entries(m.sources)){
   sources[id]=src
   const fixture=project+'/'+id+'.json'
   const d=read(fixture)
   cards[id]={}
   for(const arm of project==='pap'?'OH':'NR'){
    const file=arm==='O'?'pap/ordinary'+id+'.json':fixture
    if(arm==='O'){
     const a=structuredClone(d);assert.ok(a.files[hist])
     delete a.files[hist];save(file,a);hashes[file]=hash(file)
    }
    cards[id][arm]={sent:arm==='R'?makeCard(d,src):m.cards[id].A.sent}
    for(const family of Object.keys(schedule)){
     const prev=m.schedule[family].find(x=>x.arm==='A'&&x.fixture===fixture)
     assert.equal(makePrompt(d.task),prev.prompt)
     const {model}=prev
     schedule[family].push({family,model,arm,fixture:file,digest:hash(file),key:randomBytes(12).toString('hex'),prompt:[d.task,format].join('\n\n'),extra:arm==='R'?cue:''})
    }
   }
  }
 }
 for(const list of Object.values(schedule))for(let i=list.length-1;i>0;i--){const j=randomInt(i+1);[list[i],list[j]]=[list[j],list[i]]}
 save(filename,{frozen:new Date().toISOString(),sources,cards,hashes,schedule})
 fs.writeFileSync(filename+'.sha',hash(filename),{flag:'wx'})
 console.log(hash(filename))
}
export function openCues(){
 const m=read(filename)
 assert.equal(hash(filename),fs.readFileSync(filename+'.sha','utf8'))
 for(const k of ['otel','pap'])open(k)
 for(const [k,v] of Object.entries(m.hashes))assert.equal(hash(k),v)
 return m
}
function run(f){
 const m=openCues()
 for(const project of ['otel','pap','sql'])for(const p of open(project).schedule[f])assert.ok(fs.existsSync(folder(p)+'receipt.json'))
 for(const p of m.schedule[f]){
  const r=take(p)
  if((r.exit||!r.response)&&r.ioError!=='ETIMEDOUT')throw Error('inspect service status '+p.key)
  verify(p,r,m)
 }
 console.log('Completed cues',f)
}
function grade(){
 const m=openCues()
 for(const p of Object.values(m.schedule).flat().sort((a,b)=>tagFor(a).localeCompare(tagFor(b)))){
  const r=validate(p,m)
  const data=read(p.fixture),payload=materialize(data,r)
  const out='blind/'+tagFor(p)
  const full=read(proj(p)+'/'+data.id+'.json')
  if(p.arm==='O'){
   assert.ok(!Object.hasOwn(data.files,hist));assert.ok(!r.events.some(e=>e.range?.[0]===hist))
   assert.deepEqual({...data.files,[hist]:full.files[hist]},full.files)
   payload.files={...full.files,...payload.files}
  }
  if(!fs.existsSync(out+'.json'))save(out+'.json',payload)
  assert.deepEqual(read(out+'.json'),payload)
  let result={pass:false,invalid:payload.invalid,checks:{materialized:false}}
  if(!payload.invalid){
   const s=spawnSync('python',['-B',path.resolve(proj(p)+'/score.py'),path.resolve(out+'.json')],{timeout:60000,windowsHide:true,encoding:'utf8',env:{...process.env,PYTHONUTF8:'1'}})
   assert.equal(s.status,0)
   result=JSON.parse(s.stdout)
   assert.equal(typeof result.pass,'boolean')
  }
  const deviations=[]
  if(!r.events[0]?.range||r.events[0]?.name!=='begin')deviations.push('opening')
  if(r.events.length>14)deviations.push('budget')
  if(r.exit!==0||r.ioError)deviations.push('service')
  const v={tag:tagFor(p),id:data.id,fingerprint:hash(out+'.json'),grader:hash(proj(p)+'/score.py'),result,deviations,pass:result.pass&&!deviations.length}
  if(!fs.existsSync(out+'.result.json'))save(out+'.result.json',v)
  assert.deepEqual(read(out+'.result.json'),v)
  console.log(v.tag,v.id,v.deviations)
 }
}
if(path.resolve(process.argv[1])===import.meta.filename){
 const arg=process.argv[2]
 if(arg==='freeze')freeze()
 else if(arg==='grade')grade()
 else run(arg)
}
