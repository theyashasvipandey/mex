import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
const dir=import.meta.dirname
const read=k=>JSON.parse(fs.readFileSync(path.join(dir,k+'.json')))
const families=['claude','codex']
const approved=read('approved')
const scores={}
for(const f of families)for(const {ids,key} of read('grade-fresh').tasks){
 const body=read(key+'-'+f).response.trim().replace(/^```(?:json)?\s*|\s*```$/g,'')
 const rows=JSON.parse(body).results
 assert.deepEqual(rows.map(r=>r.id).sort(),ids.sort())
 for(const r of rows){
  assert.ok(['supported','unknown','overreach'].includes(r.grade)&&r.reason?.trim())
  const g=scores[r.id]??={}
  assert.ok(!g[f])
  g[f]=r
 }
}
const labels=[],table={}
for(const {family,kit,v31,proved} of approved){
 const total=table[family+' '+v31]??={proven:0,eligible:0,both:0,oneOrMoreOver:0,bothOver:0,unknown:0}
 for(const {card,quotes,rule,obs,verdict} of proved){
  total.proven++
  if(verdict!=='keep')continue
  const grades=families.map(f=>scores[card][f].grade)
  total.eligible++
  if(grades.every(g=>g==='supported'))total.both++
  else if(grades.includes('overreach')){
   total.oneOrMoreOver++
   if(grades.every(g=>g==='overreach'))total.bothOver++
  }else total.unknown++
  labels.push({family,kit,v31,card,obs,text:rule.text,quotes,scope:rule.scope,grades,scores:scores[card]})
 }
}
console.table(table)
for(const x of labels.filter(x=>x.v31&&x.grades.includes('overreach')))console.log(x.family,x.kit,x.grades.join('/'),x.text.slice(0,105))
fs.writeFileSync(path.join(dir,'graded.json'),JSON.stringify({labels,table},null,2))
