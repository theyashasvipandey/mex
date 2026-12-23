import fs from 'node:fs'
import path from 'node:path'
import {spawnSync} from 'node:child_process'
import {read,save} from './batch.mjs'
import {materialize} from './blind.mjs'
import assert from 'node:assert/strict'
for(const file of fs.readdirSync('blind').filter(f=>f.endsWith('.result.json'))){
 const {tag,result,id}=read('blind/'+file)
 if(!result.invalid)continue
 const raw=read('blind/'+tag+'.json').raw
 const blocks=[...raw.matchAll(/\x60{3}(?:json)?\s*(\{[\s\S]*?\})\s*\x60{3}/giu)]
 if(!blocks.length){
  const unwrapped=raw.match(/^[^{}\x60]*?(\{[\s\S]*\})\s*$/u)
  if(unwrapped)blocks.push(unwrapped)
 }
 console.log(tag,id,result.invalid,blocks.length)
 if(result.invalid!=='json'||blocks.length!==1)continue
 const proj=id.startsWith('pap')?'pap':id.startsWith('sql')?'sql':'otel'
 const data=read(proj+'/'+id+'.json')
 const value=materialize(data,{events:[],response:blocks[0][1]})
 if(value.invalid){console.log('still invalid',value.invalid);continue}
 const f='blind/'+tag+'.extracted.json'
 if(!fs.existsSync(f))save(f,value)
 assert.deepEqual(read(f),value)
 const x=spawnSync('python',['-B',path.resolve(proj+'/score.py'),path.resolve(f)],{timeout:100000,windowsHide:true,encoding:'utf8'})
 assert.equal(x.status,0)
 const v=JSON.parse(x.stdout)
 const out='blind/'+tag+'.secondary.json'
 if(!fs.existsSync(out))save(out,v)
 assert.deepEqual(read(out),v)
 console.log(tag,'after extraction',v.pass,v.error??'')
}
