import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {SETS,prRows} from '../../nr/lib/sets.mjs'
import {gradedEntries} from '../evidence.mjs'
import {sha} from '../round2/ask.mjs'
const base=import.meta.dirname
const read=f=>JSON.parse(fs.readFileSync(path.resolve(base,f)))
const old=read('../round2/compared.json')
const audit=read('../int.json')
const list=[], roll={}
for(const [name,cases] of Object.entries(Object.groupBy(old.cases,c=>c.name))){
 const set=name.split('-')[0],kit=name.slice(set.length+1)
 assert.ok(['dev','v5'].includes(set)&&Object.hasOwn(SETS[set].kits,kit))
 const file=path.join(SETS[set].entries.cur,kit,'entries.json')
 const bytes=kit==='solace-nisshi'?null:fs.readFileSync(file)
 if(bytes)assert.equal(sha(bytes),audit.repos[name].entriesSha)
 const items=gradedEntries(bytes?JSON.parse(bytes):[])
 const m=set==='dev'?'dev':'v5run'
 const {loadGradedRepo}=await import('../../'+m+'/kit/score/grading-data.mjs')
 const {pairKey}=await import('../../'+m+'/kit/score/packets.mjs')
 const data=loadGradedRepo(kit)
 assert.equal(data.digest,audit.repos[name].gradingDigest)
 const rows=prRows(set,kit)
 for(const s of data.sessions){
  const events=s.events.filter(x=>x.ai==='nonAI')
  const pr=s.pr
  const row=rows.find(x=>x.number===pr)
  const answers=[]
  for(const x of cases.filter(r=>r.pr===pr&&!r.base)){
   const {covers,wrong}=data.families[x.family]
   const e=events.find(t=>t.id===x.event)
   assert.ok(e)
   const match=[...items.values()].filter(y=>covers[pairKey(y.hash,e.hash)]?.c===1&&wrong[y.hash]?.wrong===0&&events.every(o=>covers[pairKey(y.hash,o.hash)]?.x===0))
   for(const y of match)answers.push({family:x.family,event:e.id,id:y.id,claim:y.claim})
  }
  if(answers.length)list.push({name,set,kit,pr,n:row.files.length,answers})
 }
 const eligible=list.filter(x=>x.name===name)
 roll[name]=[eligible.length,eligible.reduce((a,p)=>a+p.n,0),...['claude','codex'].map(f=>new Set(eligible.flatMap(x=>x.answers.filter(a=>a.family===f).map(a=>a.event))).size)]
}
console.log(JSON.stringify(roll))
console.log('total',list.length)
const file=path.join(base,'eligible.json')
if(!fs.existsSync(file))fs.writeFileSync(file,JSON.stringify(list,null,2))
else assert.deepEqual(JSON.parse(fs.readFileSync(file)),list)
