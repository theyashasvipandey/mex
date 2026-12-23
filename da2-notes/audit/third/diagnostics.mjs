import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {sha} from '../round2/ask.mjs'
const dir=import.meta.dirname
const read=f=>JSON.parse(fs.readFileSync(path.resolve(dir,f)))
const {charges,cases,checks,summaries}=read('report.json')
const score=read('score.json')
const manifest=read('refill.json')
const review=read('review.json')
const key=x=>x.name+'-'+x.pr
const id=x=>key(x)+'-'+x.id
const seen=new Set(charges.map(key))
assert.equal(seen.size,68)
assert.equal(score.replays.length,seen.size)
assert.ok(score.replays.every(x=>seen.has(key(x))&&x.denied===0))
assert.equal(score.replays.reduce((n,r)=>n+r.calls,0),2345)
assert.equal(score.excluded.length+score.pending.length,0)
const results=[]
for(const family of ['claude','codex']){
 const rows=read('review-'+family+'.json')
 for(const {name,current,key:k,batch,prompt} of review){
  const r=rows.find(x=>x.name===name&&x.current===current&&x.key===k)
  const {fingerprint,effort,model}=read('../round2/'+k+'-'+family+'.json')
  const system=fs.readFileSync(path.resolve(dir,'../round2/system.txt'),'utf8')
  assert.equal(fingerprint,sha(JSON.stringify({family,model,effort,system,prompt})))
  assert.equal(r.missing.length+r.unknown,0)
  assert.deepEqual(r.results.map(x=>x.id).sort(),batch.map(x=>x.id).sort())
 }
 const icons=rows.find(x=>x.name==='dev-devicon'&&x.current)
 assert.deepEqual(icons.results.filter(x=>x.verdict!=='keep').map(x=>x.id),manifest.families[family].dropped)
 for(const arm of ['mex','trail']){
  const rules=checks.filter(x=>x.family===family&&x.arm===arm)
  const flags=rules.filter(x=>x.wrong||x.contradicted)
  assert.ok(rules.every(x=>seen.has(key(x))))
  if(arm==='mex')assert.equal(new Set(rules.map(id)).size,rules.length)
  const bad=new Set(flags.map(key))
  const sample=cases.filter(x=>x.family===family&&seen.has(key(x)))
  const extra=sample.filter(x=>!x.base&&(arm==='mex'?x.plus:x.trail))
  const clean=extra.filter(x=>!bad.has(key(x)))
  const r={family,arm,n:sample.length,base:sample.filter(x=>x.base).length,incremental:extra.length,withoutFlags:clean.length,
   flags:flags.length,exposures:rules.length,flaggedPRs:bad.size,estimatedTokens:summaries[family][arm].estimatedTokens}
  results.push(r)
  console.log(JSON.stringify(r))
 }
}
const file=path.resolve(dir,'diagnostics.json')
if(fs.existsSync(file))assert.deepEqual(read(file),results)
else fs.writeFileSync(file,JSON.stringify(results,null,2),{flag:'wx'})
