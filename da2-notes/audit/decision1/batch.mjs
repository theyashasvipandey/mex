import fs from 'node:fs'
import path from 'node:path'
import {randomInt,randomBytes} from 'node:crypto'
import assert from 'node:assert/strict'
import {tokens} from '../evidence.mjs'
import {collect,makePrompt,sha,system} from './runner.mjs'
const root=import.meta.dirname
process.chdir(root)
export const read=f=>JSON.parse(fs.readFileSync(f))
export const save=(f,d)=>fs.writeFileSync(f,JSON.stringify(d,null,2),{flag:'wx'})
const projects={otel:['genai','http'],pap:['papcase','papcontrol'],sql:['sqlcase','sqlcontrol']}
const clients={claude:'claude-sonnet-5-5',codex:'gpt-6.2-sol'}
const hash=f=>sha(fs.readFileSync(f))
export const fileFor=(p)=>'frozen/'+p+'.json'
export function open(p){
 const m=read(fileFor(p))
 for(const [k,v] of Object.entries(m.hashes))assert.equal(hash(k),v,k)
 assert.equal(hash(fileFor(p)),fs.readFileSync(fileFor(p)+'.sha','utf8'))
 return m
}
function freeze(p){
 const names=projects[p]
 assert.ok(names)
 const hashes={},cards={},sources={},schedule={}
 const hashFiles=['PROTOCOL.md','system2.txt','runner.mjs','service.mjs','batch.mjs','../evidence.mjs',...fs.readdirSync(p,{withFileTypes:true}).filter(x=>x.isFile()).map(x=>p+'/'+x.name)]
 assert.ok(hashFiles.includes(p+'/score.py'))
 for(const f of hashFiles)hashes[f]=hash(f)
 for(const id of names){
  const d=read(p+'/'+id+'.json')
  assert.equal(d.id,id);assert.ok(d.pin&&d.files[d.first]&&d.task)
  let [start,end]=d.firstRange??[1,d.files[d.first].split('\n').length]
  const arr=d.files[d.first].split('\n')
  assert.ok(start>=1&&end<=arr.length&&end>=start)
  const body=arr.slice(start-1,end).join('\n')+'\n'
  assert.ok(body.length<=14500)
  const text=d.first+' lines '+start+'-'+end+' of '+arr.length+'\n'+body
  sources[id]={pin:d.pin,range:[d.first,start,end],opening:sha(text),n:Object.keys(d.files).length}
  cards[id]={}
  for(const arm of 'ABCD'){
   const card=d.cards[arm]
   assert.equal(card==='',arm==='A'||id==='http')
   if(card)assert.ok(card.startsWith(d.cards.B))
   const value=card?'Project context\n'+card:''
   const est=value?tokens(value):0
   assert.ok(est<=160)
   const content=[{type:'text',text}]
   if(value)content.push({type:'text',text:value})
   cards[id][arm]={est,chars:value.length,sent:sha(JSON.stringify(content))}
  }
 }
 if(p!=='otel'){
  const [a,b]=names.map(id=>read(p+'/'+id+'.json'))
  assert.deepEqual(a.cards,b.cards)
  assert.equal(a.task,b.task)
 }
 for(const [family,model] of Object.entries(clients)){
  const marker='sessions/marker4-'+family+'/'
  const check=read(marker+'receipt.json')
  assert.equal(check.model,model)
  assert.deepEqual(check.events.map(x=>x.name),['begin','read','search'])
  for(const s of [read(marker+'plan.json').extra.split(' ').at(-1),'indigo','match.py'])assert.ok(check.response.includes(s))
  const rows=[]
  for(const id of names)for(const arm of 'ABCD'){
   const fixture=p+'/'+id+'.json',digest=hashes[fixture]
   rows.push({family,model,arm,fixture,digest,prompt:makePrompt(read(fixture).task),key:randomBytes(12).toString('hex')})
  }
  for(let i=rows.length-1;i>0;i--){let j=randomInt(i+1);[rows[i],rows[j]]=[rows[j],rows[i]]}
  schedule[family]=rows
 }
 fs.mkdirSync('frozen',{recursive:true})
 const file=fileFor(p)
 save(file,{frozen:new Date().toISOString(),project:p,hashes,cards,sources,schedule})
 fs.writeFileSync(file+'.sha',hash(file),{flag:'wx'})
 console.log(p,hash(file),Object.values(cards).map(r=>Object.values(r).map(x=>x.est)))
}
export function verify(plan,r,m){
 const id=read(plan.fixture).id
 assert.equal(r.fingerprint,sha(JSON.stringify({plan,system})))
 assert.equal(r.model,plan.model)
 assert.equal(r.family,plan.family)
 assert.equal(r.effort,'high')
 if(r.used?.length)assert.deepEqual(r.used,[r.model])
 assert.equal(r.denials,0)
 assert.ok(r.activity.every(([t,s])=>t==='mcp_tool_call'&&s==='labfiles'))
 const begin=r.events.filter(e=>e.name==='begin'&&!e.error)
 if(begin.length){
  assert.equal(begin.length,1)
  assert.equal(begin[0].sha,m.sources[id].opening)
  assert.equal(begin[0].sentSha,m.cards[id][plan.arm].sent)
 }
 assert.ok(!r.events.some(e=>e.card&&e.name!=='begin'))
}
export function folder(plan){return 'sessions/'+plan.key+'/'}
export function take(plan){
 if(fs.existsSync(folder(plan)+'receipt.json')){
  assert.deepEqual(read(folder(plan)+'plan.json'),plan)
  return read(folder(plan)+'receipt.json')
 }
 return collect(plan)
}
export function batch(p,f){
 const m=open(p)
 for(const plan of m.schedule[f]){
  const r=take(plan)
  if((r.exit||!r.response)&&r.ioError!=='ETIMEDOUT')throw Error('inspect service status '+plan.key)
  verify(plan,r,m)
 }
 console.log('Completed',p,f)
}
if(path.resolve(process.argv[1])===import.meta.filename){
 const [project,family]=process.argv.slice(2)
 if(family==='freeze')freeze(project)
 else batch(project,family)
}
