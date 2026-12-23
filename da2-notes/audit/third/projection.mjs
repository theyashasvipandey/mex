import fs from 'node:fs'
import assert from 'node:assert/strict'
import path from 'node:path'
const dir=import.meta.dirname
const read=f=>JSON.parse(fs.readFileSync(path.resolve(dir,f)))
const r=read('report.json'),base=read('score.json'),eligible=read('eligible.json')
const all=[]
for(const writer of ['claude','codex']){
 const verdicts=read('review-'+writer+'.json')
 for(const current of [false,true]){
  const group=verdicts.filter(x=>x.current===current)
  const checked=group.flatMap(x=>x.results),missing=group.flatMap(x=>x.missing)
  assert.equal(new Set(checked.map(x=>x.id)).size,checked.length)
  const dropped=new Set(checked.filter(x=>x.verdict!=='keep').map(x=>x.id))
  const earlier=verdicts.filter(x=>!x.current).flatMap(x=>x.results)
  const changed=checked.filter(x=>!earlier.some(y=>y.id===x.id&&y.verdict===x.verdict))
  for(const family of ['claude','codex']){
   const exposures=r.checks.filter(x=>x.family===family&&x.arm==='mex'&&!dropped.has(x.id))
   const flagged=exposures.filter(x=>x.wrong||x.contradicted)
   const rows=base.cases.filter(x=>x.family===family)
   const hit=x=>x.base||x.first&&eligible.find(y=>y.name===x.name&&y.pr===x.pr).answers.some(a=>a.family===family&&a.event===x.event&&exposures.some(y=>y.name===x.name&&y.pr===x.pr&&a.id===y.id))
   const coverage=rows.filter(hit).length
   const record={writer,current,family,checked:checked.length,missing,changed,dropped:[...dropped],exposures:exposures.length,flagged:flagged.length,flaggedPRs:new Set(flagged.map(x=>x.name+'-'+x.pr)).size,coverage}
   all.push(record)
   console.log(writer,current,family,checked.length,missing.length,changed.length,dropped.size,exposures.length,flagged.length,record.flaggedPRs,coverage)
  }
 }
}
const file=path.resolve(dir,'projection.json')
if(fs.existsSync(file))assert.deepEqual(read('projection.json'),all)
else fs.writeFileSync(file,JSON.stringify(all,null,2),{flag:'wx'})
