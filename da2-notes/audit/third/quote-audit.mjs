import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {sha} from '../round2/ask.mjs'
const read=f=>JSON.parse(fs.readFileSync(path.resolve(import.meta.dirname,f)))
const system=fs.readFileSync(path.resolve(import.meta.dirname,'../round2/system.txt'),'utf8')
const families=['claude','codex']
const normalize=s=>s.trim().replace(/\s+/gu,' ')
const before=read('quote-impact.json')
const outputs=[]
const extra=[]
for(const family of families){
 const {pin,blob,results}=read('docs50-'+family+'.json'),prior=read('docs-'+family+'.json')
 assert.equal(pin,prior.pin)
 assert.equal(blob,prior.blob)
 const [item]=results
 const proofs=new Set()
 const kept=item.rows.filter(r=>r.verdict==='keep')
 assert.ok(kept.length>0)
 for(const r of kept){
  assert.equal(r.ifKept,'active')
  assert.ok(r.quote.map(normalize).includes(r.published))
  assert.ok(r.published.split(/\s+/u).length<=25)
  proofs.add(r.k)
 }
 const stats=before.find(x=>x.family===family&&x.control)
 outputs.push({family,oldKept:stats.previous,oldStrict:stats.current,newParsed:item.rows.length,newKept:kept.length})
 for(const key of [item.key,...proofs]){
  const file=key+'-'+family+'.json'
  const buf=fs.readFileSync(path.resolve(import.meta.dirname,'../round2',file))
  const r=JSON.parse(buf)
  assert.ok(r.response)
  assert.equal(r.family,family)
  assert.equal(r.model,family==='claude'?'claude-opus-5-5':'gpt-6.2-sol')
  assert.equal(r.effort,'high')
  extra.push({file,sha:sha(buf),fingerprint:r.fingerprint})
 }
}
assert.equal(extra.length,4)
const fingerprints=read('receipts.json').rows.concat(extra).map(r=>r.fingerprint)
assert.equal(new Set(fingerprints).size,fingerprints.length)
const output={outputs,extra,total:fingerprints.length}
const file=path.resolve(import.meta.dirname,'quote-audit.json')
if(fs.existsSync(file))assert.deepEqual(read(file),output)
else fs.writeFileSync(file,JSON.stringify(output,null,2),{flag:'wx'})
console.log(outputs,output.total)
