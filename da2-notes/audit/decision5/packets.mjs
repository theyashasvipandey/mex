import fs from 'node:fs'
import {SETS} from '../../nr/lib/sets.mjs'
import assert from 'node:assert/strict'
process.chdir(import.meta.dirname)
const read=f=>JSON.parse(fs.readFileSync(f))
const entries=new Map()
for(const g of ['dev','v5']){
 const s=SETS[g]
 for (const kit of Object.keys(s.kits)){
  const f=s.entries.cur+'/'+kit+'/entries.json'
  if(fs.existsSync(f))for(const {mex}of read(f))entries.set(mex.id,mex)
 }
}
const sets=[]
for(const x of read('capacity.json').cases){
 const f='../practice/'+x.name+'/'+x.s+'/calls.jsonl'
 const t=fs.readFileSync(f,'utf8').trim().split('\n').map(JSON.parse).find(y=>y.seq===x.seq)
 const claims=[]
 for(const line of t.text.split('\n').slice(1)){
  const m=line.match(/^(.*) \((mx_deep[a-f0-9]{32})\)$/)
  if(!m){console.log('missing',line.slice(0,35));continue}
  const [,body,id]=m
  const e=entries.get(id)
  assert.ok(e,id)
  const trial=body.startsWith('[learned, trial] ')
  claims.push({id,body,trial,source:e.source.type,ref:e.source.ref})
 }
 sets.push(claims)
}
fs.writeFileSync('units.json',JSON.stringify(sets,null,2))
