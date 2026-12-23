import fs from 'node:fs'
import assert from 'node:assert/strict'
process.chdir(import.meta.dirname)
const read=f=>JSON.parse(fs.readFileSync(f))
const prior=read('../int.json')
const {audit}=read('../next1/audit.json')
const {rows,details}=read('audit.json')
const fix=new Set(details.filter(x=>x.hash.startsWith('786e06')).map(x=>x.event))
const old=read('../next1/consensus.json')
const out=[]
for(const [name,info] of Object.entries(prior.repos)){
 const set=name.split('-')[0],kit=name.slice(set.length+1)
 assert.ok(['dev','v5'].includes(set))
 const dir=set==='dev'?'dev':'v5run'
 const {loadGradedRepo}=await import('../../'+dir+'/kit/score/grading-data.mjs')
 const {pairKey}=await import('../../'+dir+'/kit/score/packets.mjs')
 const r=loadGradedRepo(kit)
 assert.equal(r.digest,info.gradingDigest)
 for(const s of r.sessions)for(const e of s.events.filter(x=>x.ai==='nonAI')){
  const key=[name,s.pr,e.id].join('/'),v=old.find(x=>x.key===key)
  if(!v||v.common)continue
  const g=rows.filter(x=>x.name===name&&x.event===e.id&&x.pr===s.pr)
  assert.equal(g.length,2)
  const sql=fix.has(e.id)&&name==='v5-sqlfluff'
  const mex=v.entries.length>0&&!v.anyTrail
  const trail=v.trail&&!v.anyHeld
  if(!(mex||trail||sql))continue
  const matching=s.arms.A1.rules.filter(x=>x.arm==='trail'&&Object.values(r.families).every(f=>f.covers[pairKey(x.hash,e.hash)]?.c===1&&(f.wrong[x.hash]?.wrong===0||(sql&&x.hash.startsWith('786e06')))&&s.events.filter(t=>t.ai==='nonAI').every(t=>f.covers[pairKey(x.hash,t.hash)]?.x===0)))
  const exposure=v.entries.some(t=>t.when.every(w=>w==='early'))?'early':v.entries.some(t=>t.when.every(w=>['early','late'].includes(w)))?'later':'none'
  out.push({key,sql,original:mex?'MEX':trail?'Trail':'other',exposure,trail:matching.map(x=>x.text),mex:v.entries,block:e.block})
 }
}
assert.equal(out.filter(x=>x.original==='MEX').length,44)
assert.equal(out.filter(x=>x.original==='Trail').length,4)
assert.equal(out.filter(x=>x.sql).length,7)
assert.ok(out.every(x=>x.original!=='Trail'||x.trail.length))
const f='opportunities.json'
if(fs.existsSync(f))assert.deepEqual(read(f),out)
else fs.writeFileSync(f,JSON.stringify(out,null,2),{flag:'wx'})
for(const z of out.filter(x=>!x.sql&&!x.key.includes('devicon')))console.log(z.key,z.exposure,z.trail.join(';'),z.block.replace(/\s+/g,' ').slice(0,410))
console.log(out.length)
