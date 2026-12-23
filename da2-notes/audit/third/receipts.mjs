import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {sha} from '../round2/ask.mjs'
const dir=path.resolve(import.meta.dirname,'../round2')
const used=fs.readdirSync(dir).filter(f=>/^(patch3|edit4|g37|o40|r40|fill|rev45|ref46|docs47|gate47)-[a-z0-9_-]+-(claude|codex)\.json$/u.test(f))
const rows=used.sort().map(file=>{
 const raw=fs.readFileSync(path.resolve(dir,file))
 const {family,effort,model,fingerprint,response,used}=JSON.parse(raw)
 assert.equal(file.endsWith('-'+family+'.json'),true)
 assert.equal(model,family==='claude'?'claude-opus-5-5':'gpt-6.2-sol')
 assert.ok(response?.trim().length&&fingerprint.length===64)
 if(used)assert.deepEqual(used,[model])
 return {file,model,family,effort,sha:sha(raw),fingerprint}
})
assert.equal(new Set(rows.map(x=>x.fingerprint)).size,rows.length)
const counts=list=>Object.fromEntries(Object.entries(Object.groupBy(list,x=>x.family+' '+x.effort)).map(([k,v])=>[k,v.length]))
const groups=Object.fromEntries(Object.entries(Object.groupBy(rows,r=>r.file.split('-')[0])).map(([key,list])=>[key,counts(list)]))
console.log(rows.length,counts(rows),groups)
if(process.argv[2]==='save'){
 const target=path.resolve(import.meta.dirname,'receipts.json')
 const out={groups,rows}
 if(fs.existsSync(target))assert.deepEqual(JSON.parse(fs.readFileSync(target)),out)
 else fs.writeFileSync(target,JSON.stringify(out,null,2),{flag:'wx'})
}
