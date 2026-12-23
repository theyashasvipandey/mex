import fs from 'node:fs'
import assert from 'node:assert/strict'
import path from 'node:path'
import {SETS} from '../../nr/lib/sets.mjs'
import {sha} from '../round2/ask.mjs'
import {parseGateWithCounts} from '../../scratch/join/version5/g40.mjs'
const dir=import.meta.dirname
const read=f=>JSON.parse(fs.readFileSync(path.resolve(dir,f)))
const system=fs.readFileSync(path.resolve(dir,'../round2/system.txt'),'utf8')
const kit='devicon'
const [plan]=read('review.json').filter(x=>x.current&&x.name==='dev-'+kit)
const {key,prompt,batch,evidence}=plan
const data=read(path.join(SETS.dev.entries.cur,kit,'entries.json'))
const selected=read('eligible.json').filter(x=>x.kit===kit).slice(0,6).map(x=>x.pr)
const arms={original:data},families={}
const ids=xs=>xs.map(x=>x.mex.id)
for(const family of ['claude','codex']){
 const {model,effort,response,fingerprint}=read('../round2/'+key+'-'+family+'.json')
 assert.equal(fingerprint,sha(JSON.stringify({family,model,effort,system,prompt})))
 const parsed=parseGateWithCounts(response,batch,{...evidence,named:new Map(evidence.named),guides:new Map(evidence.guides)})
 assert.equal(parsed.unknown+parsed.missing.length,0)
 const dropped=new Set(parsed.results.filter(x=>x.verdict!=='keep').map(x=>x.id))
 const kept=data.filter(x=>!dropped.has(x.mex.id))
 assert.equal(kept.length+dropped.size,data.length)
 const arm=Object.keys(arms).find(k=>JSON.stringify(ids(arms[k]))===JSON.stringify(ids(kept)))??family
 arms[arm]=kept
 families[family]={arm,key,dropped:[...dropped]}
}
function save(file,data){
 const f=path.resolve(dir,file)
 if(fs.existsSync(f))assert.deepEqual(read(f),data)
 else fs.writeFileSync(f,JSON.stringify(data,null,2),{flag:'wx'})
}
for(const [arm,items] of Object.entries(arms))save('icons-'+arm+'.json',items)
save('refill.json',{selected,arms:Object.keys(arms),families})
console.log(selected,Object.keys(arms),Object.values(families).map(x=>x.dropped.map(id=>id.slice(-4))))
