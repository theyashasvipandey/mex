import {checkLocally} from './published.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const read=f=>JSON.parse(fs.readFileSync(f))
const reach=read('reach.json'),diffs=read('diffs.json')
const reports=[]
for(const d of diffs){
 const {id,tag,diff,files}=d
 if(!files.length)continue
 for(const mode of ['original','allTouched']){
  const notes=reach[id].notes.map(n=>({...n,touches:mode==='original'?[]:files}))
  const out=checkLocally({notes,diff,files,skills:[],now:new Date('2026-05-23T12:00:00Z')})
  assert.equal(out.files,files.length);assert.equal(out.notes,8)
  reports.push({mode,id,tag,...out})
 }
}
for(const [k,g] of Object.entries(Object.groupBy(reports,r=>r.mode))){
 console.log(k,g.length,'diffs with conflicts',g.filter(r=>r.findings.some(f=>f.verdict==='conflict')).length,'with findings',g.filter(r=>r.findings.length).length)
 console.log(Object.entries(Object.groupBy(g.flatMap(r=>r.findings),x=>x.verdict)).map(([k,t])=>[k,t.length]))
}
const f='check.json'
if(fs.existsSync(f))assert.deepEqual(read(f),JSON.parse(JSON.stringify(reports)))
else fs.writeFileSync(f,JSON.stringify(reports,null,2),{flag:'wx'})
