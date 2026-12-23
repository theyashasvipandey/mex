import {load,read,verify,write,sha,freeze,shuffle,key} from './collect.mjs'
import assert from 'node:assert/strict'
const previous=verify('mixed')
const plan=[],index=[]
for(const p of load('mix-index.json').filter(x=>x.arm==='local')){
 const job=previous.find(x=>x.id===p.id),old=previous.find(x=>x.id===load('mix-index.json').find(y=>y.arm==='both'&&y.name===p.name&&y.i===p.i).id)
 const kept=[]
 const input=job.input.split('\n').map(line=>{
  if(!line.startsWith('{"id"'))return line
  const j=JSON.parse(line)
  if(j.local) {
   if(Buffer.byteLength(j.local.text)>=1536-8)delete j.local
   else kept.push(j.obs[0])
  }
  return JSON.stringify(j)
 }).join('\n')
 console.log(p.name,p.i,'kept',kept,input.length)
 if(!kept.length)continue
 assert.ok(input.length<90000)
 const id=key()
 index.push({...p,arm:'uncut',id,kept})
 plan.push({...job,id,input})
}
write('uncut-index.json',index)
freeze('uncut',shuffle(plan),['uncut.mjs','uncut-protocol.md','mixed.sha','uncut-index.json'])
