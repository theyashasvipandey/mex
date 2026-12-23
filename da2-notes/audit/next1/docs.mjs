import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {randomBytes,randomInt} from 'node:crypto'
import {collect,sha,system,makePrompt} from './docs-run/runner.mjs'
import {materialize} from '../decision1/blind.mjs'
import {tokens} from '../evidence.mjs'
import {decode} from '../practice-lib.mjs'
process.chdir(import.meta.dirname)
const [mode,family]=process.argv.slice(2)
const read=f=>JSON.parse(fs.readFileSync(f))
const hash=f=>sha(fs.readFileSync(f))
const save=(f,x)=>{if(fs.existsSync(f))assert.deepEqual(read(f),JSON.parse(JSON.stringify(x)));else fs.writeFileSync(f,JSON.stringify(x,null,2),{flag:'wx'})}
const protocol='Exploratory positive and negative docs tasks selected for the new feature on one known repo. One randomized block per signed-in client at high effort. Compare base, all eight archived initialization rules and all actual MEX first read messages with shared base. No edits to other files. Sphinx control requires byte-exact replacement of three literal spans only. Content task requires both published notes edited, preserving surrounding content and both platform examples. Require three names in order and mention of the default. Read answers for semantics separately. Allow a single intact object after leading prose without braces, no suffix. Retain literal validity, cost, direct partner and implementation reads. A failure to inspect the implementation is recorded separately from patch correctness. No retries for submitted answers. Do not execute proposed edits.'
const note=(d,p)=>{
 const body=d.files[p]
 const pos=body.indexOf(' setting is omitted, SQLFluff will look for the profile')
 const start=body.lastIndexOf('\n',pos)+1,end=body.indexOf('\n',body.indexOf('dbt debug --config-dir',pos))
 assert.ok(pos>0&&end>pos&&start>0)
 return [body.slice(0,start),body.slice(start,end),body.slice(end)]
}
function judge(d,g){
 const {id,files,first,partner}=d
 const changed=Object.keys(files).filter(k=>files[k]!==g.files[k])
 const checks={}
 if(id==='docmarkup'){
   const [a,b,c]=note(d,first)
   const target=b.replace(/`([^`]+)`/g,'``$1``')
   assert.equal(target.length-b.length,6)
   checks.scope=changed.length===1&&changed[0]===first
   checks.spans=g.files[first]===a+target+c
 }else{
   checks.scope=changed.length===2&&[first,partner].every(p=>changed.includes(p))
   for(const p of [first,partner]){
     const [a,b,c]=note(d,p),body=g.files[p]
     const text=body.slice(a.length,-c.length).replace(/\s+/g,' ')
     checks[p+'-limited']=body.startsWith(a)&&body.endsWith(c)
     checks[p+'-order']=/profiles_dir.*DBT_ENGINE_PROFILES_DIR.*DBT_PROFILES_DIR/.test(text)&&/default/i.test(text)
     checks[p+'-examples']=text.includes('~/.dbt/')&&text.includes('dbt debug --config-dir')
   }
 }
 return {changed,checks,pass:!g.invalid&&Object.values(checks).every(Boolean)}
}
if(mode==='freeze'){
 assert.ok(!fs.existsSync('docs-plan.json'))
 const raw='a1sql/package-docs.json',ctx=read(raw),frozen=read('experiment.json')
 assert.equal(hash('experiment.json'),read('frozen.json'))
 const files=['docs.mjs','docs-run/runner.mjs','docs-run/service.mjs','../decision1/blind.mjs','experiment.json','final.exe',raw,'docs-run/sql/docdefault.json','docs-run/sql/docmarkup.json']
 assert.equal(ctx.hook,hash('final.exe'))
 const plan=[]
 for(const [family,model] of Object.entries({claude:'claude-sonnet-5-5',codex:'gpt-6.2-sol'})){
   const block=[]
   for(const x of ctx.results){
     const fixture='sql/'+x.id+'.json',fp='docs-run/'+fixture,d=read(fp)
     assert.equal(d.pin,ctx.pin);assert.ok(x.exactFile)
     const src=d.files[d.first].split('\n').slice(d.firstRange[0]-1,d.firstRange[1]).join('\n')+'\n'
     assert.equal(sha(src),x.content)
     for(const c of x.calls)assert.ok(decode(c.raw,c.event).text===c.text&&!c.denied&&!c.malformed&&!c.rc)
     judge(d,{files:d.files})
     const atStart=x.calls.slice(0,2).map(c=>c.text).filter(Boolean).join('\n')
     const follow=x.calls.slice(2).map(c=>c.text).filter(Boolean).join('\n')
     assert.ok(follow.includes(d.partner))
     for(const arm of ['base','mex','trail']){
       const p=frozen.plan.find(y=>y.family===family&&y.id==='sqlcase'&&y.arm===(arm==='trail'?'trail':'base'))
       const prefix=p.prompt.split('\n\nRequest\n\n')[0]
       assert.ok(prefix.length<p.prompt.length)
       if(arm==='trail')assert.ok(prefix.includes('both old and new places'))
       const prompt=[prefix,arm==='mex'?atStart:'','Request',makePrompt(d.task)].filter(Boolean).join('\n\n')
       block.push({key:'docs-'+randomBytes(9).toString('hex'),family,model,arm,id:d.id,fixture,digest:hash(fp),prompt,extra:arm==='mex'?follow:'',cost:arm==='mex'?tokens(atStart)+tokens(follow):p.added})
     }
   }
   while(block.length)plan.push(block.splice(randomInt(block.length),1)[0])
 }
 assert.equal(plan.length,12)
 save('docs-plan.json',{protocol,hashes:Object.fromEntries(files.map(f=>[f,hash(f)])),plan})
 save('docs-seal.json',hash('docs-plan.json'))
 console.log(hash('docs-plan.json'))
}else{
 const {hashes,plan}=read('docs-plan.json')
 assert.equal(hash('docs-plan.json'),read('docs-seal.json'))
 for(const [f,v] of Object.entries(hashes))assert.equal(hash(f),v)
 const rows=[]
 for(const p of plan){
   const dir='docs-run/sessions/'+p.key+'/'
   if(mode==='run'&&p.family===family&&!fs.existsSync(dir)){
     const r=collect(p)
     if(r.exit!==0||r.reported||!r.response||!r.events.length)throw Error('inspect '+p.key)
   }
   if(mode!=='score'||!fs.existsSync(dir+'receipt.json'))continue
   const r=read(dir+'receipt.json'),d=read('docs-run/'+p.fixture)
   assert.equal(r.fingerprint,sha(JSON.stringify({plan:p,system})))
   assert.deepEqual(read(dir+'plan.json'),p)
   assert.equal(r.events.find(e=>e.name==='begin'&&!e.error)?.card,p.extra)
   const literal=materialize(d,r),cut=r.response.indexOf('{')
   const row=literal.invalid==='json'&&cut>0&&!r.response.slice(0,cut).includes('}')?materialize(d,{...r,response:r.response.slice(cut)}):literal
   const u=r.usage
   const score={key:p.key,id:p.id,arm:p.arm,family:p.family,...judge(d,row),format:!literal.invalid,invalid:row.invalid,partner:row.reads.includes(d.partner),impl:row.reads.includes(d.impl),ms:r.ms,calls:r.events.length,errors:r.events.filter(e=>e.error).length,added:p.cost,input:u.input_tokens+(u.cache_creation_input_tokens??0)+(u.cache_read_input_tokens??0),output:u.output_tokens}
   rows.push(score)
   console.log(p.id,p.family,p.arm,score.pass,score.format,score.partner,score.impl,score.changed.length)
 }
 if(mode==='score'&&rows.length===12)save('docs-scores.json',rows)
}
