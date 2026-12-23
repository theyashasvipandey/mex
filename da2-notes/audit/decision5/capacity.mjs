import fs from 'node:fs'
import {SETS} from '../../nr/lib/sets.mjs'
import assert from 'node:assert/strict'
process.chdir(import.meta.dirname)
const read=f=>JSON.parse(fs.readFileSync(f))
const index=new Map(), inventory={}
for (const group of ['dev','v5']) {
 const s=SETS[group]
 for(const kit in s.kits){
   const f=s.entries.cur+'/'+kit+'/entries.json'
   if(!fs.existsSync(f))continue
   for(const {mex:e} of read(f)){
    const key=e.source.label?.startsWith('Learned, trial. ')?e.source.type:'other'
    const match=key==='review'&&e.source.ref.match(/^https:\/\/github\.com\/[A-Za-z0-9][A-Za-z0-9-]{0,38}\/[A-Za-z0-9_.-]{1,100}\/pull\/([1-9][0-9]{0,9})$/u)
    const kind=match?'attributed':key
    inventory[kind]=(inventory[kind]??0)+1
    if(match)index.set(e.id,match[1])
   }
 }
}
let sessions=0, blocks=0, eligible=0, added=0, risk=0
const cases=[]
const tokens=x=>Math.ceil(Buffer.byteLength(x)/4)
for (const name of fs.readdirSync('../practice').filter(x=>x.startsWith('cohort5-'))){
 const root='../practice/'+name
 for(const s of fs.readdirSync(root).filter(x=>x.endsWith('-candidate'))){
  if (!fs.existsSync(root+'/'+s+'/calls.jsonl')){console.log('missing',name,s);continue}++sessions
  const seen=new Set()
  for (const call of fs.readFileSync(root+'/'+s+'/calls.jsonl','utf8').trim().split('\n').map(s=>JSON.parse(s))){
    if (!call.text?.includes('[learned, trial]'))continue
    const ids=Array.from(call.text.matchAll(/\((mx_deep[a-f0-9]{32})\)/g),m=>m[1])
    const links=ids.filter(id=>index.has(id))
    if(seen.has(call.text))continue
    seen.add(call.text)
    ++blocks
    if(!links.length)continue
    ++eligible
    const cost=links.map(id=>' [advisory from PR #'+index.get(id)+']').reduce((a,t)=>a+tokens(t),0)
    added+=cost
    const was=tokens(call.text)
    const crowded=was<=200&&was+cost>200
    if(crowded)risk++
    cases.push({name,s,seq:call.seq,was,cost,crowded,ids,links})
  }
 }
}
let summary={inventory,sessions,blocks,eligible,added,risk}
console.log(summary)
fs.writeFileSync('capacity.json',JSON.stringify({summary,cases},null,2))

