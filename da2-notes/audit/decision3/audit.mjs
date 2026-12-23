import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {SETS} from '../../nr/lib/sets.mjs'
import {gradedEntries} from '../evidence.mjs'
import {execFileSync} from 'node:child_process'
process.chdir(import.meta.dirname)
const raw=f=>fs.readFileSync(f), read=f=>JSON.parse(raw(f))
const sha=b=>createHash('sha256').update(b).digest('hex')
const save=(f,x)=>{const s=JSON.stringify(x,null,2);if(fs.existsSync(f))assert.equal(sha(raw(f)),sha(s));else fs.writeFileSync(f,s,{flag:'wx'})}
const old=read('../next1/audit.json').audit,prior=read('../int.json')
const overlay=read('../round2/result.json'),meta=read('../round2/extra.json').filter(x=>x.key.startsWith('old-'))
const details=[],rows=[]
for(const [name,info] of Object.entries(prior.repos)){
 const set=name.split('-')[0],kit=name.slice(set.length+1)
 assert.ok(['dev','v5'].includes(set))
 const dir=set==='dev'?'dev':'v5run'
 const {loadGradedRepo}=await import('../../'+dir+'/kit/score/grading-data.mjs')
 const {pairKey}=await import('../../'+dir+'/kit/score/packets.mjs')
 const r=loadGradedRepo(kit)
 assert.equal(r.digest,info.gradingDigest)
 const all=kit==='solace-nisshi'?null:raw(path.join(SETS[set].entries.cur,kit,'entries.json'))
 if(all)assert.equal(sha(all),info.entriesSha)
 const items=gradedEntries(all?JSON.parse(all):[])
 for(const family of ['claude','codex']){
  const {covers,wrong}=r.families[family]
  const cExtra=new Map(),wExtra=new Map()
  for(const p of meta.filter(p=>p.kit===kit)){
   const q=overlay[family].old[p.key]
   if(p.kind==='covers')for(const {id,rules,contradicts} of q)cExtra.set(pairKey(p.hash,p.eventHash[id]),{c:+rules.includes('R1'),x:+contradicts.includes('R1')})
   else wExtra.set(p.hash,{wrong:+q[0].wrong})
  }
  for(const x of old.filter(v=>v.name===name&&v.family===family)){
    const s=r.sessions.find(s=>s.pr===x.pr),evs=s.events.filter(t=>t.ai==='nonAI'),event=evs.find(e=>e.id===x.event)
    const row={name,family,event:x.event,pr:x.pr,base:x.base,mexEarly:x.plus,trail:x.trail}
    const cov=(e,y)=>covers[pairKey(y.hash,e.hash)]??cExtra.get(pairKey(y.hash,e.hash))
    for(const [arm,entries] of [['mex',[...items.values()]],['trail',s.arms.A1.rules.filter(y=>y.arm==='trail')]]){
      const accepted=[],rejected=[]
      for(const y of entries){
        if(cov(event,y)?.c!==1||!evs.every(e=>cov(e,y)?.x===0))continue
        const w=wrong[y.hash]??wExtra.get(y.hash)
        if(w?.wrong===0)accepted.push(y.hash)
        if(w?.wrong===1)rejected.push({hash:y.hash,text:y.text??y.claim,id:y.id,reason:w.reason,files:w.files})
      }
      const expected=arm==='mex'?x.available:x.trail
      assert.equal(x.base||accepted.length>0,expected)
      row[arm+'Match']=expected
      row[arm+'Dropped']=!expected&&rejected.length>0
      row[arm+'Overlap']=expected||rejected.length>0
      if(row[arm+'Dropped'])for(const y of rejected)details.push({name,family,event:x.event,pr:x.pr,arm,block:event.block,...y})
    }
    rows.push(row)
  }
 }
}
assert.equal(rows.length,1424)
const unique=xs=>new Set(xs).size
for(const f of ['claude','codex'])for(const a of ['mex','trail']){
 const d=details.filter(x=>x.family===f&&x.arm===a)
 const g=rows.filter(x=>x.family===f)
 console.log(f,a,g.filter(x=>x[a+'Match']).length,g.filter(x=>x[a+'Dropped']).length,unique(d.map(x=>x.hash)))
}
for(const g of Object.values(Object.groupBy(details,x=>x.hash))){
 console.log(g[0].arm,g[0].name,g[0].hash.slice(0,6),...['claude','codex'].map(f=>g.filter(x=>x.family===f).length),g[0].text.slice(0,74))
}
const check=details.filter(x=>x.hash==='786e06f1974e5b6be7da27e0c5a646811324a48e845f440eb96275be8fd78c0e')
assert.equal(check.length,14)
const pins=[]
for(const pr of new Set(check.map(x=>x.pr))){
 const record=prior.records.find(x=>x.name==='v5-sqlfluff'&&x.pr===pr)
 const base=read('../next1/stages.json').out.find(x=>x.name==='v5-sqlfluff'&&x.pr===pr).base
 const list=execFileSync('git',['-C','../../scratch/nr/git/v5-sqlfluff.git','ls-tree','-d','--name-only',base,'--','docs/source','docsv'],{encoding:'utf8',env:{...process.env,GIT_NO_LAZY_FETCH:'1'}}).trim().split('\n')
 assert.deepEqual(list,['docs/source','docsv'])
 const objects=check.filter(x=>x.pr===pr&&x.family==='claude')
 assert.ok(objects.every(x=>/docsv|in parallel/i.test(x.block)))
 pins.push({pr,base,list,events:objects.map(x=>x.event)})
}
save('audit.json',{rows,details,pins})
