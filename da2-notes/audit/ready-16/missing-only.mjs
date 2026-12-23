import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {judge} from './grading41/judge.mjs'
import {load,save,sha} from './grading41/evidence.mjs'
const out=path.resolve('advice-panel')
const {plan,pin}=load(path.join(out,'plan.json'))
const {table}=load(path.join(out,'answers.json'))
const groups=load('competitor/blind.json',pin)
const [cmd]=process.argv.slice(2)
const todo=[]
// Freeze a supplement only for requests where a group response included
// zero item IDs. Do not replace a returned item or infer a typo.
for(const p of plan){
 const pack=JSON.parse(p.input)
 const ids=pack.flatMap(g=>g.items.map(i=>i.id))
 if(!ids.every(id=>table[id][p.family].rating==='ungraded'))continue
 assert.equal(pack.length,1)
 assert.equal(p.family,'claude')
 const {id:group,...g}=pack[0]
 assert.deepEqual(groups.find(z=>z.id===group),pack[0])
 const raw=load(path.join(out,'runs',p.id,'receipt.json'))
 const rows=JSON.parse(raw.response)
 assert.equal(rows.length,1)
 assert.equal(rows[0].id,group)
 const step=7
 for(let k=0;k<ids.length;k+=step){
   const input=JSON.stringify([{...g,items:g.items.slice(k,k+step)}])
   todo.push({family:p.family,id:'s-'+sha(p.id+'-'+k).slice(0,16),input,system:p.system})
 }
}
assert.equal(todo.length,4)
const file=path.join(out,'missing-only.json')
if(cmd==='plan'){save(file,todo);process.exit()}
assert.deepEqual(load(file),todo)
for(const p of todo){
 const filename=path.join(out,'runs',p.id,'receipt.json')
 if(cmd==='run'&&!fs.existsSync(filename))judge(out,p,'claude-sonnet-5-5')
 const rec=load(filename)
 assert.equal(rec.plan,sha(JSON.stringify(p)))
 assert.equal(rec.exit,0);assert.equal(rec.activity.length+rec.denials,0)
 assert.equal(rec.model,'claude-sonnet-5-5')
 const rows=JSON.parse(rec.response.trim().replace(/^(?:```(?:json)?\s*)|(?:```)$/gi,'').trim())
 for(const {id} of JSON.parse(p.input)[0].items){
   const found=rows.filter(o=>o.id===id&&['direct','adjacent','unrelated'].includes(o.rating)&&o.why)
   if(found.length!==1)continue
   assert.equal(table[id].claude.rating,'ungraded')
   table[id].claude=found[0]
 }
}
if(cmd==='score')save(path.join(out,'supplemented.json'),{table,pin})
console.log('supplement included. Missing',Object.values(table).filter(row=>Object.values(row).some(x=>x.rating==='ungraded')).length)
