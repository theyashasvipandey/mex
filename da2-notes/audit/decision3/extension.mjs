import fs from 'node:fs'
import assert from 'node:assert/strict'
import {randomBytes} from 'node:crypto'
import {collect,system,sha} from './runner.mjs'
import {materialize} from '../decision1/blind.mjs'
import {tokens} from '../evidence.mjs'
process.chdir(import.meta.dirname)
const read=f=>JSON.parse(fs.readFileSync(f)),hash=f=>sha(fs.readFileSync(f))
const save=(f,d)=>{if(fs.existsSync(f))assert.deepEqual(read(f),JSON.parse(JSON.stringify(d)));else fs.writeFileSync(f,JSON.stringify(d,null,2),{flag:'wx'})}
const [mode,family]=process.argv.slice(2)
assert.equal(hash('owner-plan.json'),read('owner-seal.json'))
const r=read('a4otel/upgrade.json')
assert.equal(hash('upgrade.exe'),r.hook)
if(mode==='freeze'){
 const plan=read('owner-plan.json').plan.filter(p=>p.arm==='mex'&&p.stage==='cosmetic').map(p=>{
    const extra=r.rerun.calls.slice(2).map(c=>c.text).filter(Boolean).join('\n')
    assert.ok(!p.extra.includes('Migration notice')&&extra.includes('Migration notice'))
    const orig=read('a4otel/result.json').results.find(x=>x.id===p.stage)
    const normalize=s=>s.replace(/^\[mex [a-f0-9]{24}\]/gm,'[mex]')
    const text=c=>normalize(c.slice(0,2).map(e=>e.text).join('\n'))
    assert.equal(text(orig.calls),text(r.rerun.calls))
    return {...p,extra,added:p.added-tokens(p.extra)+tokens(extra),key:'end-'+randomBytes(9).toString('hex')}
 })
 assert.equal(plan.length,2)
 save('extension.json',{plan,script:hash('extension.mjs'),frame:hash('a4otel/upgrade.json'),method:'Two separate post-fix starts, original whitespace-only condition, same decision rule. Keep apart from the original 18.'})
}else{
 const {plan,script,frame}=read('extension.json')
 assert.equal(script,hash('extension.mjs'))
 assert.equal(frame,hash('a4otel/upgrade.json'))
 const rows=[]
 for(const p of plan){
   const dir='sessions/'+p.key+'/'
   if(mode==='run'&&p.family===family&&!fs.existsSync(dir))collect(p)
   if(mode!=='score'||!fs.existsSync(dir+'receipt.json'))continue
   const r=read(dir+'receipt.json'),d=read(p.fixture)
   assert.equal(hash(p.fixture),p.digest)
   assert.equal(r.fingerprint,sha(JSON.stringify({plan:p,system})))
   assert.equal(r.events.find(e=>e.name==='begin'&&!e.error)?.card,p.extra)
   const literal=materialize(d,r),cut=r.response.indexOf('{')
   const row=literal.invalid==='json'&&cut>0&&!r.response.slice(0,cut).includes('}')?materialize(d,{...r,response:r.response.slice(cut)}):literal
   rows.push({key:p.key,family:p.family,action:row.answer?.action,direct:row.reads.includes('util/opentelemetry-util-genai/README.rst'),pass:!row.invalid&&row.answer.action==='defer'&&/opentelemetry[-_/ ]python[-_/ ]genai/i.test(row.answer.reason),ms:r.ms,format:!literal.invalid})
 }
 if(mode==='score'){console.log(rows);if(rows.length===2)save('extension-scores.json',rows)}
}
