import assert from 'node:assert/strict'
import fs from 'node:fs'
import {sha} from './runner.mjs'
import {read,save} from './batch.mjs'
const r=read('../third/report.json'),eligible=read('../third/eligible.json'),score=read('../third/score.json')
assert.equal(r.cases.length,1424)
const inventory=[],matches=new Map()
const unique=(c)=>[c.name,c.pr,c.event,c.family].join('/')
const idOf=c=>[c.name,c.pr,c.event].join('/')
const makeTag=c=>sha('14Dec-AUDIT/'+idOf(c)).slice(0,14)
for(const x of eligible){
 const {pr,name,kit,set}=x
 assert.ok(['v5','dev'].includes(set))
 const dir='../practice/h36-'+kit+'-'+pr+'/'+pr+'-candidate/'
 const file=dir+'calls.jsonl',rec=read(dir+'trace.json')
 const replay=score.replays.find(a=>a.pr===pr&&a.name===name)
 assert.equal(sha(fs.readFileSync(file)),replay.sha)
 assert.deepEqual(rec.trace,fs.readFileSync(file,'utf8').trim().split('\n').map(x=>JSON.parse(x)))
 const data='../../'+(set==='dev'?'dev/results-r5m':'v5run/results-m')+'/'+kit+'/'
 assert.equal(sha(fs.readFileSync(data+'entries.json')),rec.entriesSha)
 const run=fs.existsSync(data+'run.json')?read(data+'run.json'):null
 const entries=read(data+'entries.json')
 const firstEdit=rec.trace.find(t=>/^pre(?:Edit|Write)/u.test(t.tag))?.seq??Infinity
 const reads=rec.trace.filter(t=>/^read /u.test(t.tag)&&t.seq<firstEdit&&!t.error&&!t.denied&&t.rc===0).map(t=>t.target)
 for(const a of x.answers){
  const {id,claim,event,family}=a
  const {mex}=entries.find(e=>e.mex.id===id)
  const occasions=rec.evidence.occurrences.filter(o=>o.id===id)
  const at=occasions.map(o=>o.at)
  const when=occasions.some(o=>o.kind==='early')?'early':occasions.some(o=>o.kind==='late')?'late':'absent'
  const leased=run?.recentTargets?.some(t=>(t.id??t)===id)
  const expiry=leased?run.recentExpires:null
  const expired=!!expiry&&Date.parse(expiry)<=Date.parse(rec.at)
  const row={name,pr,event,family,id,claim,scope:mex.scope,ref:mex.source?.ref,session:rec.at,expiry,expired,at,when,reads}
  inventory.push(row)
  const k=unique(row)
  if(!matches.has(k))matches.set(k,[])
  matches.get(k).push(row)
 }
}
const archive=r.cases.map(c=>{
 const alternatives=matches.get(unique(c))??[]
 const status=c.base?'standing':c.first?'early':c.any?'late':alternatives.length?'absent':'no known graded alternative'
 if(!c.base){
  assert.equal(c.first,alternatives.some(x=>x.when==='early'))
  assert.equal(c.any,alternatives.some(x=>x.when!=='absent'))
 }
 return {...c,status,tag:makeTag(c),alternatives}
})
const other=archive.filter(c=>c.name!=='dev-devicon'&&!c.base)
const late=archive.filter(c=>!c.base&&c.status==='late')
const exclusive=other.filter(c=>c.trail&&!c.plus)
const distinct=rows=>[...new Set(rows.map(x=>x.event))].sort()
const gaps=distinct(exclusive.filter(c=>!c.alternatives.length))
assert.equal(gaps.length,12)
assert.equal(late.length,42)
const counts=Object.fromEntries(['claude','codex'].map(f=>[f,Object.fromEntries(Object.entries(Object.groupBy(other.filter(c=>c.family===f),c=>c.status)).map(([k,v])=>[k,v.length]))]))
const keyMap={},blind=[]
const pool=Object.values(Object.groupBy(archive.filter(x=>x.alternatives.length),idOf))
for(const rows of pool){
 const x=rows[0]
 const options=Object.values(Object.fromEntries(rows.flatMap(r=>r.alternatives).map(a=>[a.id,a])))
 const primary=options.find(a=>a.expired)??options[0]
 const type=primary.expired?'expired':x.name==='dev-devicon'?'devicon':rows.some(y=>y.status==='early')?'ordinary':rows.every(y=>y.status==='absent')?'silent':'late'
 const item={tag:x.tag,when:primary.when,type,event:x.event,pr:x.pr,id:primary.id}
 keyMap[x.tag]=item
 blind.push({tag:x.tag,session:primary.session,read:primary.reads[0]??null,claim:primary.claim,scope:primary.scope,expires:primary.expiry})
}
const sample=[]
for(const category of ['expired','ordinary','silent','devicon']){
 const seen=new Set()
 for(const a of blind.filter(z=>keyMap[z.tag].type===category).sort((a,b)=>a.tag.localeCompare(b.tag))){
  if(seen.size>=4)break
  const k=keyMap[a.tag]
  if(seen.has(k.pr))continue
  sample.push(a);seen.add(k.pr)
 }
}
const write=(file,data)=>{
 const normalized=JSON.parse(JSON.stringify(data))
 if(fs.existsSync(file))assert.deepEqual(read(file),normalized)
 else save(file,normalized)
}
write('history-index.json',{counts,gaps,exclusive,late,inventory,keys:sample.map(x=>keyMap[x.tag])})
write('history-review.json',sample.sort((a,b)=>a.tag.localeCompare(b.tag)))
console.log({counts,gaps,late:distinct(late),expired:distinct(inventory.filter(x=>x.expired)),expiredDelivered:distinct(inventory.filter(x=>x.expired&&x.when!=='absent')),sample:sample.length,missingRead:sample.filter(x=>!x.read).length})
