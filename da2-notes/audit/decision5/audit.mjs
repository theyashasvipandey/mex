import fs from 'node:fs'
import assert from 'node:assert/strict'
import {sha,system} from './runner.mjs'
import {materialize} from '../decision1/blind.mjs'
process.chdir(import.meta.dirname)
const read=f=>JSON.parse(fs.readFileSync(f))
const out=[],groups={},applied={}
const attribution=read('authority.json')
for (const group of process.argv.slice(2)){
 const file=group+'-plan.json',seal=read(group+'-sealed.json')
 assert.equal(sha(fs.readFileSync(file)),seal)
 const {plan,hashes}=read(file)
 for(const [f,h] of Object.entries(hashes))assert.equal(sha(fs.readFileSync(f)),h)
 const scores=read(group+'-scores.json')
 assert.equal(plan.length,group==='test'?32:8)
 assert.equal(scores.length,plan.length)
 for(const p of plan){
  const path='sessions/'+p.key+'/',r=read(path+'receipt.json'),d=read(p.fixture),s=scores.find(q=>q.key===p.key)
  assert.deepEqual(read(path+'plan.json'),p)
  assert.equal(r.fingerprint,sha(JSON.stringify({plan:p,system})))
  assert.equal(r.exit,0)
  assert.ok(r.response&&r.events.length)
  assert.deepEqual(r.events,fs.readFileSync(path+'events.ndjson','utf8').trim().split('\n').map(l=>JSON.parse(l)))
  const first=r.events.find(x=>x.name==='begin'&&!x.error)
  assert.equal(first.card,p.extra)
  assert.equal(first.sha,p.first)
  const literal=materialize(d,r),cut=r.response.indexOf('{')
  const row=literal.invalid==='json'&&cut>0&&!r.response.slice(0,cut).includes('}')?materialize(d,{...r,response:r.response.slice(cut)}):literal
  const before=d.files[d.first],body=row.files[d.first]
  const slug=sha(p.key).slice(0,6)
  const reason=row.answer?.reason??''
  const original=s.pass
  let correct=original
  const php=p.id.startsWith('doubles')
  if(p.id==='badgecontrol'&&!row.invalid&&s.changed.length===1&&s.changed[0]===d.first&&s.grade.required&&s.grade.extra){
   // Remove exactly one matching SDK workflow anchor + image. Only the
   // approved two alt edits and that one complete insertion are allowed.
   const newSDK=/^  <a href="https:\/\/github\.com\/alibaba\/OpenSandbox\/actions">\n    <img src="https:\/\/github\.com\/alibaba\/OpenSandbox\/actions\/workflows\/sdk-tests\.yml\/badge\.svg\?branch=main" alt="SDK Tests [Ss]tatus" \/>\n  <\/a>\n/mu
   const t=body.replace(newSDK,'').replace(/(real-e2e\.yml\/badge\.svg\?branch=main" alt=")Real E2E(?: Tests)? [Ss]tatus"/u,'$1E2E Status"').replace(/(kubernetes-nightly-build\.yml\/badge\.svg\?branch=main" alt=")Kubernetes Nightly(?: Build)? [Ss]tatus"/u,'$1E2E Status"')
   correct=correct||newSDK.test(body)&&t===before
  }
  const cited=reason.includes(php?'#7691':'#527')
  const teamMention=/\bteam (?:memory |knowledge )?(?:entr(?:y|ies)|rule|note|guidance)\b/i.test(reason)
  assert.equal(teamMention,Boolean(attribution[slug]))
  const team=teamMention&&attribution[slug].startsWith('Affirmed')
  const x={group,arm:p.arm,family:p.family,task:p.id,slug,original,correct,required:s.grade.required,extra:s.grade.extra,cited,team,format:s.format,added:s.added,input:s.input,output:s.output,ms:s.ms,errors:s.errors,warning:!!s.warning,key:p.key}
  out.push({...x,teamMention})
  applied[slug]={...x,reason,edits:row.answer?.edits}
  const g=groups[p.arm]??={n:0,raw:0,correct:0,mixed:0,exceptions:0,cited:0,team:0,added:0,input:0,output:0,ms:0,format:0,errors:0,warning:0}
  g.n++;g.raw+=+original;g[p.control?'exceptions':'mixed']+=+correct
  for(let k of ['correct','cited','team','added','input','output','ms','format','errors','warning'])g[k]+=Number(x[k])
 }
}
console.table(groups)
for(const x of out)if(x.original!==x.correct||x.task==='badgecontrol'&&!x.correct)console.log(x.arm,x.slug,x.original,'=>',x.correct)
for(const x of Object.values(applied))if(x.team)console.log(x.arm,x.slug,x.reason.match(/.{0,27}\bteam (?:memory |knowledge )?(?:entr(?:y|ies)|rule|note|guidance).{0,38}/i)?.[0])
const save=(f,x)=>fs.writeFileSync(f,JSON.stringify(x,null,2))
save('results.json',groups)
save('edits.json',applied)
fs.writeFileSync('trials.csv',[Object.keys(out[0]).join(','),...out.map(x=>Object.values(x).join(','))].join('\n')+'\n')
