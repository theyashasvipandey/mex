import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
const root=import.meta.dirname
const read=name=>JSON.parse(fs.readFileSync(path.join(root,name+'.json')))
const totals=[],stages=[]
for(const family of ['claude','codex'])for(const v31 of [false,true]){
 const group={family,v31,calls:0,chars:0,input:0,output:0,ms:0,usd:family==='claude'?0:null}
 for(const [stage,src] of [['writer','fresh'],['gate','fresh-gate-'+family]]){
  for(const job of read(src).tasks.filter(t=>t.v31===v31)){
   const r=read(job.key+'-'+family)
   assert.equal(r.family,family)
   const u=r.usage
   const input=u.input_tokens+(u.cache_creation_input_tokens??0)+(u.cache_read_input_tokens??0)
   const row={family,v31,stage,kit:job.kit,chars:job.prompt.length,input,output:u.output_tokens,ms:r.ms,usd:r.usd??null}
   stages.push(row)
   group.calls++
   for(const field of ['chars','input','output','ms','usd'])if(group[field]!==null)group[field]+=row[field]
  }
 }
 assert.equal(group.calls,10)
 totals.push(group)
}
console.table(totals)
fs.writeFileSync(path.join(root,'usage-results.json'),JSON.stringify({totals,stages},null,2))
