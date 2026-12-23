import path from 'node:path'
import fs from 'node:fs'
import {gradedEntries} from '../evidence.mjs'
import {SETS} from '../../nr/lib/sets.mjs'
const root=import.meta.dirname
const read=p=>JSON.parse(fs.readFileSync(p))
const miss=read(path.join(root,'compared.json')).cases.filter(x=>x.trail&&!x.mex)
const saved=read('audit/int.json')
const rows=[]
for(const [name,cases] of Object.entries(Object.groupBy(miss,x=>x.name))){
 const set=name.split('-')[0],kit=name.slice(set.length+1)
 const dir=set==='dev'?'dev':'v5run'
 const {loadGradedRepo}=await import('../../'+dir+'/kit/score/grading-data.mjs')
 const {pairKey}=await import('../../'+dir+'/kit/score/packets.mjs')
 const r=loadGradedRepo(kit)
 const items=gradedEntries(read(path.join(SETS[set].entries.cur,kit,'entries.json')))
 for(const {pr,event,family} of cases){
  const s=r.sessions.find(x=>x.pr===pr)
  const {covers,wrong}=r.families[family]
  const ev=s.events.filter(x=>x.ai==='nonAI'),ob=ev.find(x=>x.id===event)
  const clean=t=>covers[pairKey(t.hash,ob.hash)]?.c===1&&wrong[t.hash]?.wrong===0&&ev.every(o=>covers[pairKey(t.hash,o.hash)]?.x===0)
  const trail=s.arms.A1.rules.filter(clean).map(x=>x.text)
  const held=[...items.values()].filter(clean).map(x=>x.claim)
  const status=saved.records.find(x=>x.name===name&&x.pr===pr).events.find(x=>x.family===family&&x.event===event)?.status
  rows.push({kit,pr,event,family,status,trail,held,objection:ob.block})
 }
}
fs.writeFileSync(path.join(root,'misses.json'),JSON.stringify(rows,null,2))
for(const [key,items] of Object.entries(Object.groupBy(rows,x=>x.trail[0])))console.log(items[0].kit,items.map(x=>x.status).join(','),key.slice(0,110))
