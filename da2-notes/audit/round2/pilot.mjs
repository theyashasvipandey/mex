import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {ask,sha} from './ask.mjs'
const [f,list='batch.json',dest='responses']=process.argv.slice(2)
const root=path.resolve(import.meta.dirname,'../behavior')
const batch=JSON.parse(fs.readFileSync(path.join(root,list)))
assert.ok(['claude','codex'].includes(f)&&batch.length<=18)
const out=path.join(root,dest,f)
fs.mkdirSync(out,{recursive:true})
for (const {id,prompt,sha256} of batch){
 assert.match(id,/^[a-z0-9_-]+$/i)
 const data=fs.readFileSync(path.join(root,prompt),'utf8')
 assert.equal(sha(data),sha256)
 const r=ask(f,'pilot-'+id,data)
 const target=path.join(out,id+'.txt')
 if(fs.existsSync(target))assert.equal(fs.readFileSync(target,'utf8'),r.response)
 else fs.writeFileSync(target,r.response,{flag:'wx'})
}
