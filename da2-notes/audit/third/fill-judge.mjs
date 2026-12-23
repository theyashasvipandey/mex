import fs from 'node:fs'
import assert from 'node:assert/strict'
import {ask,sha} from '../round2/ask.mjs'
const [family,file]=process.argv.slice(2)
const {packets}=JSON.parse(fs.readFileSync('audit/third/'+file))
for(const {name,prompt,key} of packets.sort((a,b)=>a.key.localeCompare(b.key))){
 if(file==='fill42.json'&&name==='v5-sqlfluff') continue
 assert.equal(key,'fill-'+sha(prompt).slice(0,18))
 ask(family,key,prompt)
}
