import fs from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
process.chdir(import.meta.dirname)
const text=f=>fs.readFileSync(f,'utf8'),read=f=>JSON.parse(text(f))
const hash=f=>createHash('sha256').update(fs.readFileSync(f)).digest('hex')
const keep=new Set('report.md verify.mjs opportunities.mjs analysis.mjs projects.mjs analysis.json opportunities.json repositories.csv trials.csv scores.json owner-scores.json extension-scores.json check.json diffs.json check.mjs changes.mjs announce.mjs audit.mjs audit.json state/compare.json state/seed.json upgrade.exe rebuilt.exe analysis.json timing.out proofFinal.out recheck.out upgrade.out checkFinal.out a4otel/upgrade.json a4otel/retake.json'.split(' '))
const cases=new Set()
for(const [name,seal,n] of [['plan','frozen',32],['owner-plan','owner-seal',18],['extension',null,2]]){
 const f=name+'.json'
 keep.add(f)
 const pos=read(f)
 assert.equal(pos.plan.length,n)
 if(seal){
  assert.equal(hash(f),read(seal+'.json'))
  keep.add(seal+'.json')
  for(const [path,digest] of Object.entries(pos.hashes)){assert.equal(hash(path),digest,path);keep.add(path)}
 }else{
  assert.equal(hash('extension.mjs'),pos.script)
  keep.add('extension.mjs')
  assert.equal(hash('a4otel/upgrade.json'),pos.frame)
 }
 for(const p of pos.plan){
   const folder='sessions/'+p.key+'/'
   assert.ok(!cases.has(p.key))
   cases.add(p.key)
   assert.deepEqual(read(folder+'plan.json'),p)
   const r=read(folder+'receipt.json')
   const lines=text(folder+'events.ndjson').trim().split('\n').map(t=>JSON.parse(t))
   assert.deepEqual(r.events,lines)
   assert.equal(r.exit,0)
   assert.ok(r.response&&r.usage&&r.effort==='high')
   assert.equal(hash(p.fixture),p.digest)
   assert.equal(r.events.find(x=>!x.error&&x.name==='begin').card,p.extra)
   if(p.family==='claude')assert.ok(r.used.includes(p.model))
   assert.equal(fs.readdirSync(folder+'empty').length,0)
   for(const suffix of ['plan.json','receipt.json','events.ndjson'])keep.add(folder+suffix)
 }
}
assert.equal(cases.size,52)
assert.deepEqual([...cases].sort(),fs.readdirSync('sessions').sort())
assert.equal(text('trials.csv').trim().split('\n').length,53)
assert.equal(text('repositories.csv').trim().split('\n').length,33)
for(const [name,expected] of [['state',[16,0,0,0,16]],['after',[16,16,0,0,16]],['final',[16,16,0,0,16]]]){
 const path=name+'/events.json'
 keep.add(path)
 const r=read(path)
 assert.equal(r.rows.length,8)
 assert.equal(r.receipts.length,80)
 for(const agent of ['claude-code','codex']){
  const checks=['initial','cosmetic','reversal','missing','restored'].map(s=>{
   const group=r.receipts.filter(x=>x.agent===agent&&x.stage===s)
   assert.equal(group.length,8)
   assert.equal(new Set(group.map(x=>x.code)).size,8)
   return group.filter(x=>x.shown).length
  })
  assert.deepEqual(checks,expected.map(n=>n/2))
 }
}
assert.equal(hash('upgrade.exe'),hash('rebuilt.exe'))
assert.equal(read('a4otel/upgrade.json').hook,hash('rebuilt.exe'))
assert.equal(text('timing.out').match(/^--- FAIL: TestNoOpTiming/gm)?.length,6)
assert.equal(text('timing.out').match(/^--- PASS: TestNoOpTiming/gm)?.length,6)
for(const [,href] of text('report.md').matchAll(/\]\(([^)]+)\)/g))if(!href.startsWith('https://'))assert.ok(fs.existsSync(href),href)
const out=Object.fromEntries([...keep].sort().map(f=>[f,hash(f)]))
if(process.argv[2]==='record')fs.writeFileSync('digests.json',JSON.stringify(out,null,2),{flag:'wx'})
assert.deepEqual(read('digests.json'),out)
console.log('Verified',keep.size,'file hashes, 52 session receipts with original event logs, 240 native events across three builds, report links, release identity and both timing results.')
