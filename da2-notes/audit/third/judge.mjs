import fs from 'node:fs'
import assert from 'node:assert/strict'
import {ask,sha} from '../round2/ask.mjs'
const prompts=JSON.parse(fs.readFileSync(process.argv[3]||'audit/third/guides.json'))
for(const {key,prompt} of prompts.sort((a,b)=>a.key.localeCompare(b.key))){
 if(prompts.filter(x=>x.key===key).length>1)continue
 assert.equal(key,'g37-'+sha(prompt).slice(0,16))
 ask(process.argv[2],key,prompt,{effort:'high'})
}
