import fs from 'node:fs'
import assert from 'node:assert/strict'
process.chdir(import.meta.dirname)
const read=f=>JSON.parse(fs.readFileSync(f))
const scores=read('docs-scores.json')
assert.equal(scores.length,12)
const csv=[['client','arm','task','content_pass','literal_pass','partner_read','implementation_read','changed','ms','calls','errors','added_estimate','input_including_cache','output']]
for(const r of scores){
 const receipt=read('docs-run/sessions/'+r.key+'/receipt.json')
 const answer=JSON.parse(receipt.response.slice(receipt.response.indexOf('{')))
 const fingerprint=''+r.key.slice(5,10)
 console.log(fingerprint,r.family,r.arm,r.id,+r.pass,+r.format,+r.partner,+r.impl,r.changed.length,r.calls,r.input,r.output,r.added,r.errors,Object.entries(r.checks).filter(([k,v])=>!v).map(([k,v])=>k).join(' '),answer.edits.some(x=>x.new.includes('current working directory'))?'CWD':'')
 csv.push([r.family,r.arm,r.id,+r.pass,+(r.format&&r.pass),+r.partner,+r.impl,r.changed.length,r.ms,r.calls,r.errors,r.added,r.input,r.output])
}
const f='documents.csv',s=csv.map(row=>row.join(',')).join('\n')+'\n'
if(fs.existsSync(f))assert.equal(fs.readFileSync(f,'utf8'),s)
else fs.writeFileSync(f,s,{flag:'wx'})
for(const [k,g] of Object.entries(Object.groupBy(scores,r=>r.arm)))console.log(k,['pass','partner','impl','calls','input','output','ms'].map(c=>g.reduce((v,x)=>v+Number(x[c]),0)))
