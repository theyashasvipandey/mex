import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {SETS} from '../../nr/lib/sets.mjs'
import {materialize} from '../decision1/blind.mjs'
import {system} from './runner.mjs'
process.chdir(import.meta.dirname)
const read=f=>JSON.parse(fs.readFileSync(f)),sha=b=>createHash('sha256').update(b).digest('hex'),hash=f=>sha(fs.readFileSync(f))
function save(f,b){
 const body=typeof b==='string'?b:JSON.stringify(b,null,2)
 if(fs.existsSync(f))assert.equal(hash(f),sha(body),f)
 else fs.writeFileSync(f,body,{flag:'wx'})
}
const inputs=read('input.json')
const evidence=read('sources.json')
for(const x of Object.values(inputs).filter(x=>!x.control)){
 const s=SETS[x.set], date=execFileSync('git',['-C',s.clones+'/'+x.kit,'log','-1','--format=%cI',x.pin],{encoding:'utf8'}).trim()
 const source=Object.values(evidence).find(v=>x.evidence.includes('/'+v.pr_number)||x.evidence.includes('#'+v.pr_number))
 assert.ok(source.verified&&Date.parse(source.time)<Date.parse(date))
 const receipt=read('a1'+x.kit+'/result.json')
 assert.equal(receipt.entries,hash(s.entries.cur+'/'+x.kit+'/entries.json'))
 assert.equal(receipt.pin,x.pin)
 assert.equal(receipt.hook,hash('../decision3/upgrade.exe'))
}
const trials=[],allEdits=[],totals={}
for(const [group,n] of [['screen',8],['test',32],['follow',16]]){
 const file=group+'-plan.json'
 assert.equal(hash(file),read(group+'-sealed.json'))
 const {plan,hashes}=read(file)
 for(const [f,h] of Object.entries(hashes))assert.equal(hash(f),h,f)
 const scores=read(group+'-scores.json')
 assert.equal(n,scores.length)
 assert.equal(n,plan.length)
 for(const p of plan){
  const x=scores.find(y=>y.key===p.key)
  assert.equal(p.digest,hash(p.fixture))
  const path='sessions/'+p.key+'/'
  assert.deepEqual(read(path+'plan.json'),p)
  const r=read(path+'receipt.json')
  assert.equal(r.exit,0)
  if(p.family==='claude')assert.ok(r.used.includes(p.model))
  assert.equal(r.fingerprint,sha(JSON.stringify({plan:p,system})))
  assert.deepEqual(r.events,fs.readFileSync(path+'events.ndjson','utf8').trim().split('\n').map(s=>JSON.parse(s)))
  const a=r.events.find(x=>x.name==='begin'&&!x.error)
  assert.equal(a.card,p.extra)
  assert.equal(a.sha,p.first)
  assert.equal(fs.readdirSync(path+'empty').length,0)
  const d=read(p.fixture),z=materialize(d,{...r,response:r.response.slice(r.response.indexOf('{'))})
  assert.ok(!z.invalid)
  if(group==='follow'){
   const old=read('test-plan.json').plan.find(t=>t.id===p.id&&t.arm===p.arm)
   for(const field of ['prompt','digest','first','extra'])assert.equal(old[field],p[field])
  }
  allEdits.push({group,client:p.family,task:p.id,arm:p.arm,key:p.key,answer:z.answer})
  trials.push({group,task:x.id,control:p.control,arm:x.arm,client:x.family,round:p.round??1,pass:x.pass,required:x.grade.required,extra:x.grade.extra,scope:x.grade.scope,format:x.format,added:x.added,input:x.input,output:x.output,ms:x.ms,calls:x.calls,errors:x.errors,clientWarning:!!x.warning,key:p.key})
 }
}
assert.equal(new Set(trials.map(x=>x.key)).size,56)
assert.deepEqual(fs.readdirSync('sessions').sort(),trials.map(x=>x.key).sort())
for(const [k,g] of Object.entries(Object.groupBy(trials,x=>[x.group,x.arm].join('/')))){
 const sum=f=>g.reduce((s,x)=>s+Number(x[f]),0)
 totals[k]={n:g.length,passed:sum('pass'),mixed:g.filter(t=>!t.control&&t.pass).length,controls:g.filter(t=>t.control&&t.pass).length,added:sum('added'),input:sum('input'),output:sum('output'),ms:sum('ms'),errors:sum('errors'),formatFailed:g.length-sum('format')}
}
const overlap=read('overlap-latest.json'),titles=read('titles.json'),hist=read('hits-before.json')
const status={},lost=[]
for(const [name,v] of Object.entries(titles)){
 const rows=overlap.filter(z=>z.name===name)
 for(const {pr,base} of v.pairs)for(const entry of v.entries){
  const g=rows.filter(z=>z.prs.includes(pr)&&z.id===entry.mex.id)
  if(!g.length)continue
  const retained=g.some(z=>z.kept)
  const inside=g.some(z=>z.kind==='inside'),general=g.some(z=>z.kind==='general')
  const tag=[retained?'retained':'removed',inside?'inside':general?'general':'outside'].join('_')
  status[tag]=(status[tag]??0)+1
  if(!retained)lost.push({name,pr,base,id:entry.mex.id,claim:g[0].claim,kind:tag,titles:g.map(z=>z.title)})
 }
}
const countBy=(a,f)=>Object.fromEntries(Object.entries(Object.groupBy(a,f)).map(([n,x])=>[n,x.length]))
const summary={totals,history:{projects:hist.totals.filter(x=>x.n).length,comparisons:hist.totals.reduce((s,t)=>s+t.n,0),titles:hist.totals.reduce((s,t)=>s+t.unique,0),commits:Object.keys(read('paths.json')).length,old:overlap.length,retained:overlap.filter(z=>z.kept).length,byScope:countBy(overlap,z=>[z.kept?'retained':'removed',z.kind].join('_')),perRuleAndPR:status}}
console.table(totals);console.log(summary.history)
save('results.json',summary);save('edits.json',allEdits);save('removed.json',lost)
save('trials.csv',[Object.keys(trials[0]),...trials.map(t=>Object.values(t))].map(row=>row.join(',')).join('\n')+'\n')
