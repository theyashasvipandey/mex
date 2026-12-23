import {DatabaseSync} from 'node:sqlite'
import {registerHooks} from 'node:module'
import path from 'node:path'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const root=import.meta.dirname
registerHooks({resolve(specifier,context,next){
 try{return next(specifier,context)}
 catch(error){
  if(error.code!=='ERR_MODULE_NOT_FOUND'||!specifier.startsWith('.')||!specifier.endsWith('.js'))throw error
  const source=new URL(specifier.slice(0,-3)+'.ts',context.parentURL)
  if(!fs.existsSync(source))throw error
  return next(source.href,context)
 }
}})
const repos=process.argv.slice(2)
for(let repo of repos){
 let result={}
 for(const dir of fs.readdirSync(root).filter(f=>f.endsWith('-'+repo+'-claude-code')&&f!=='beta-hono-claude-code')){
  const d=JSON.parse(fs.readFileSync(path.join(root,dir,'results.json')))
  const db=new DatabaseSync(path.join(root,dir,'home/.mex/record.db'),{readOnly:true})
  const obs=db.prepare('select payload from learning_observations where not forgotten order by at,id').all().map(x=>JSON.parse(x.payload))
  const pending=db.prepare("select reason,state,count(*) n from review group by reason,state").all()
  const {parseEntry}=await import('./'+d.rev+'/src/knowledge/entry.ts')
  for(const x of d.entries){
   let file=path.join(root,dir,'home/.mex/projects',x.relative)
   const entry=parseEntry(fs.readFileSync(file,'utf8'))
   assert.equal(entry.mex.id,x.id)
   assert.equal(entry.mex.status,x.review.status)
   assert.equal(x.body,entry.text.trim())
  }
  const packs={}
  for(let rev of ['beta','candidate']){
   const {packObservations}=await import('./'+rev+'/src/learn-deeper/norm-writer.ts')
   packs[rev]=packObservations(obs,[],false,rev==='candidate').map(x=>x.length)
  }
  const counts={notes:d.entries.length,review:d.review.length,parsed:d.entries.length,obs:obs.length,obsPRs:new Set(obs.map(r=>r.pull).filter(Boolean)).size,linkedPRs:new Set(d.entries.flatMap(e=>e.evidenceRead?.support?.pulls??[])).size,pending,packs}
  console.log(repo,d.rev,JSON.stringify(counts))
  result[d.rev]=counts
  assert.equal(d.entries.length,d.review.length)
  assert.equal(d.outcome.learned,d.review.length)
  const reserved=d.batches.reduce((sum,x)=>sum+JSON.parse(x.pricing).settledTokens,0)
  assert.equal(reserved,d.jobTokens)
  const rejected=d.calls.filter(c=>c.tokens===0&&c.estimated)
  const held=rejected.reduce((n,c)=>n+JSON.parse(db.prepare("select b.pricing from model_calls c join model_batches b on b.id=c.batch_id where c.id=?").get(c.id).pricing).settledTokens,0)
  assert.equal(d.stats.total.tokens+held,d.jobTokens)
  db.close()
 }
 fs.writeFileSync(repo+'-validated.json',JSON.stringify(result,null,2))
}
