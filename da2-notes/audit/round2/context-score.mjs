import path from 'node:path'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const root=import.meta.dirname
const read=k=>JSON.parse(fs.readFileSync(path.resolve(root,k+'.json')))
const samples=read('samples')
const links=read('../blind-c225e2a59363244c3b5f430f/links')
const both={}
for(const f of ['claude','codex']){
 const results=read('contexts').flatMap(({name,ids})=>{
  const rows=JSON.parse(read('ctx-'+name+'-'+f).response.trim().replace(/^```(?:json)?\s*|\s*```$/g,'')).results
  assert.deepEqual(rows.map(r=>r.id).sort(),ids.sort())
  assert.ok(rows.every(x=>['supported','unknown','overreach'].includes(x.grade)))
  return rows
 })
 assert.equal(results.length,29)
 both[f]=results
 console.log(f,Object.fromEntries(Object.entries(Object.groupBy(results,x=>x.grade)).map(([key,g])=>[key,g.length])))
}
for(const [i,{id}] of samples.entries()){
 const grades=Object.values(both).map(rows=>rows.find(r=>r.id===id))
 if(grades.some(r=>r.grade==='overreach'))console.log(i,grades.map(r=>r.grade),grades.find(r=>r.grade==='overreach').reason)
}
const v=links.filter(x=>x.type==='truth'&&x.observations.some(o=>o.arm==='candidate'&&o.kind==='early'&&o.grades.some(g=>g.wrong==null)))
console.log('early ungraded',v.length,v.map(x=>samples.findIndex(s=>s.id===x.id)))
for(const f of Object.keys(both))console.log(f,v.map(x=>both[f].find(r=>r.id===x.id).grade).join(','))
fs.writeFileSync(path.join(root,'contexts-result.json'),JSON.stringify(both,null,2))
