import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {SETS} from '../../nr/lib/sets.mjs'
import {gradedEntries} from '../evidence.mjs'
import {ask,sha} from './ask.mjs'
export const root=import.meta.dirname
export const blind=path.resolve(root,'../blind-c225e2a59363244c3b5f430f')
const json=p=>JSON.parse(fs.readFileSync(p))
const links=json(path.join(blind,'links.json'))
const targets=links.filter(x=>x.type==='truth')
const historical=fs.readFileSync('scratch/nr/run/int/score-dev.txt','utf8').split(/\r?\n/).filter(x=>x.includes('\tclaude\tcovers\t')).map(x=>x.split('\t'))
assert.equal(historical.length,2)
const packets=[],samples=[]
const keys=new Set()
for(const kit of [...new Set([...targets.map(x=>x.kit),...historical.map(x=>x[1])])].sort()){
 const set=SETS.dev.kits[kit]?'dev':'v5'
 assert.ok(Object.hasOwn(SETS[set].kits,kit))
 const dir=path.join(SETS[set].entries.cur,kit)
 const m='../../'+(set==='dev'?'dev':'v5run')+'/kit/score/'
 const {PINNED}=await import(m+'lib.mjs')
 const {coversPackets,wrongPackets,wrongEvidence,WRONG_HEAD}=await import(m+'packets.mjs')
 const head=execFileSync('git',['-C',PINNED[kit],'rev-parse','HEAD'],{encoding:'utf8'}).trim()
 assert.equal(head,SETS[set].kits[kit].pin)
 if(fs.existsSync(path.join(dir,'run.json')))assert.equal(head,json(path.join(dir,'run.json')).head)
 const entries=json(path.join(dir,'entries.json'))
 const items=gradedEntries(entries)
 for(const [,repo,,,id,hash,event] of historical.filter(x=>x[1]===kit)){
  const hashes=new Set([hash])
  for(const kind of ['wrong','covers']){
   const p=f=>kind==='wrong'?wrongPackets(repo,f,{delivered:hashes}):coversPackets(repo,f,{hashes})
   const a=p('claude')
   assert.deepEqual(a,p('codex'))
   assert.equal(a.packets.length,1)
   const packet=a.packets[0]
   assert.deepEqual(Object.values(packet.map??a.map),[hash])
   if(kind==='covers')assert.ok(Object.values(packet.eventHash).includes(event))
   packets.push({key:'old-'+kit+'-'+kind,kit,head,hash,kind,...packet})
   keys.add(hash)
  }
 }
 for(const link of targets.filter(x=>x.kit===kit)){
  const {mex:e}=entries.find(x=>x.mex.id===link.entry)
  const {claim,hash}=items.get(link.entry)
  samples.push({id:link.id,kit,head,hash,text:claim,scope:e.scope,kind:e.kind,source:e.source.type,quote:e.source.quote,ref:e.source.ref})
  if(keys.has(hash)||!link.observations.some(o=>o.grades.some(g=>g.wrong==null)))continue
  const ev=wrongEvidence(kit,{text:claim,hash,scope:e.scope})
  packets.push({key:'w-'+link.id,kit,head,hash,kind:'wrong',ids:['W1'],prompt:WRONG_HEAD+'\n\n## W1\n\n'+ev.text,files:ev.files})
  keys.add(hash)
 }
}
function freeze(file,data){
 const filePath=path.join(root,file+'.json')
 const body=JSON.stringify(data,null,2)
 if(fs.existsSync(filePath))assert.equal(fs.readFileSync(filePath,'utf8'),body)
 else fs.writeFileSync(filePath,body,{flag:'wx'})
}
freeze('samples',samples)
freeze('extra',packets)
console.log(packets.length,packets.reduce((n,p)=>n+p.prompt.length,0),'chars')
console.log(samples.reduce((g,s)=>{g[s.source]=(g[s.source]??0)+1;return g},{}))
const [family]=process.argv.slice(2)
if(family)for(const {key,prompt} of packets.filter(p=>p.key.startsWith('old-')))ask(family,key,prompt)
