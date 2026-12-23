import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import path from 'node:path'
import assert from 'node:assert/strict'
import {materialize} from '../decision1/blind.mjs'
import {sha} from '../decision1/runner.mjs'
process.chdir(import.meta.dirname)
const r=f=>JSON.parse(fs.readFileSync(f))
const grades=r('grades.json'),rows=[]
assert.equal(grades.length,36)
for(const g of grades){
 const p=r('experiment.json').plan.find(x=>sha(x.key).slice(0,18)===g.tag)
 const receipt=r('../decision1/sessions/'+p.key+'/receipt.json')
 let score=g.grade,action=g.action
 if(g.invalid==='json'){
  const cut=receipt.response.indexOf('{')
  assert.ok(cut>0&&!receipt.response.slice(0,cut).includes('}'))
  const data=r('../decision1/'+p.fixture)
  const doc=materialize(data,{...receipt,response:receipt.response.slice(cut)})
  assert.ok(!doc.invalid)
  const f='blind/'+g.tag+'-suffix.json'
  if(!fs.existsSync(f))fs.writeFileSync(f,JSON.stringify(doc),{flag:'wx'})
  else assert.deepEqual(r(f),doc)
  action=doc.answer.action
  score=JSON.parse(execFileSync('python',['-B',path.resolve('../decision1',p.proj,'score.py'),path.resolve(f)],{encoding:'utf8',timeout:60000}))
 }
 rows.push({...g,action,score,strict:g.pass&&g.calls<=14&&g.first==='begin'&&!g.denials})
}
for(const [k,t] of Object.entries(Object.groupBy(rows,x=>x.family+' '+x.arm)))console.log(k,t.filter(x=>x.pass).length,t.filter(x=>x.score.pass).length,t.filter(x=>x.strict).length,t.filter(x=>!x.score.pass).map(x=>x.id+'-'+JSON.stringify(x.score.checks).slice(0,148)))
if(fs.existsSync('sensitivity.json'))assert.deepEqual(JSON.parse(JSON.stringify(rows)),r('sensitivity.json'))
else fs.writeFileSync('sensitivity.json',JSON.stringify(rows,null,2),{flag:'wx'})
