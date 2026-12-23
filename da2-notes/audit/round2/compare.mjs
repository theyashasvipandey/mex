import {readFileSync,writeFileSync} from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {gradedEntries} from '../evidence.mjs'
import {SETS} from '../../nr/lib/sets.mjs'
import {sha} from './ask.mjs'
const read=file=>JSON.parse(readFileSync(file))
const root=import.meta.dirname
const audit=read('audit/int.json')
const overlay=read(path.join(root,'result.json'))
const meta=read(path.join(root,'extra.json')).filter(x=>x.key.startsWith('old-'))
const table={},cases=[]
for(const [name,saved] of Object.entries(audit.repos)){
 const set=name.split('-')[0],kit=name.slice(set.length+1)
 assert.ok(['v5','dev'].includes(set))
 const dir=set==='dev'?'dev':'v5run'
 const {loadGradedRepo}=await import('../../'+dir+'/kit/score/grading-data.mjs')
 const {pairKey}=await import('../../'+dir+'/kit/score/packets.mjs')
 const r=loadGradedRepo(kit)
 assert.equal(r.digest,saved.gradingDigest)
 const all=kit==='solace-nisshi'?null:readFileSync(path.join(SETS[set].entries.cur,kit,'entries.json'))
 if(all)assert.equal(sha(all),saved.entriesSha)
 const items=gradedEntries(all?JSON.parse(all):[])
 const records=audit.records.filter(x=>x.name===name&&!x.reason)
 for(const family of ['claude','codex']){
  const {covers,wrong}=r.families[family]
  const cExtra=new Map(),wExtra=new Map()
  for(const p of meta.filter(p=>p.kit===kit)){
   const rows=overlay[family].old[p.key]
   if(p.kind==='covers')for(const {id,rules,contradicts} of rows){
    const k=pairKey(p.hash,p.eventHash[id])
    assert.ok(!covers[k])
    cExtra.set(k,{c:+rules.includes('R1'),x:+contradicts.includes('R1')})
   }else{assert.ok(!wrong[p.hash]);wExtra.set(p.hash,{wrong:+rows[0].wrong})}
  }
  for(const s of r.sessions){
   const row=records.find(x=>x.pr===s.pr)
   if(!row)continue
   const ev=s.events.filter(e=>e.ai==='nonAI')
   if(!ev.length)continue
   const base=s.arms.A0.rules,trail=s.arms.A1.rules.filter(t=>t.arm==='trail')
   assert.deepEqual(base.map(x=>x.hash).sort(),s.arms.A1.rules.filter(t=>t.arm!=='trail').map(x=>x.hash).sort())
   const early=[...new Set(row.occurrences.filter(o=>o.kind==='early').map(o=>o.id))].map(id=>items.get(id))
   const view={base,trailOnly:trail,earlyOnly:early,trail:[...base,...trail],mex:[...base,...early]}
   for(const e of ev){
    const out={family,name,pr:s.pr,event:e.id}
    for(const [arm,rules] of Object.entries(view)){
     const record=table[family+' '+arm]??={n:0,covered:0,clean:0,unknown:0,wrong:0}
     const c=(rule,o)=>{const k=pairKey(rule.hash,o.hash);return covers[k]??cExtra.get(k)}
     const w=rule=>(wrong[rule.hash]??wExtra.get(rule.hash))?.wrong
     const hits=rules.filter(rule=>c(rule,e)?.c===1)
     const clean=hits.some(rule=>w(rule)===0&&ev.every(o=>c(rule,o)?.x===0))
     const missing=rules.some(rule=>c(rule,e)?.c==null||w(rule)==null||ev.some(o=>c(rule,o)?.x==null))
     record.n++
     if(hits.length)record.covered++
     if(clean)record.clean++
     if(missing)record.unknown++
     if(rules.some(rule=>w(rule)===1||ev.some(o=>c(rule,o)?.x===1)))record.wrong++
     out[arm]=clean
    }
    cases.push(out)
   }
  }
 }
}
console.table(table)
writeFileSync(path.join(root,'compared.json'),JSON.stringify({table,cases},null,2))
