import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {resolve} from 'node:path'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {decode} from '../practice-lib.mjs'
import {SETS} from '../../nr/lib/sets.mjs'
import {evidence,gradedEntries} from '../evidence.mjs'
const dir=import.meta.dirname
const raw=f=>readFileSync(resolve(dir,f))
const read=f=>JSON.parse(raw(f))
const sha=f=>createHash('sha256').update(raw(f)).digest('hex')
const rev='0fab962a97e759fb3e5072cd8059f70aae5bcdef'
const cli='9938ab561a5f99d9c95f820a50ce208b8ccb3a25ef90f0955affdccbe1c4d554'
const previous='f9f82d1e01ed8f4c6b4a03d10468837e2d4744ad'
const prefix=process.argv[2]??'loc51'
assert.match(prefix,/^loc[0-9]{2}$/)
const samples=Object.values(Object.groupBy(read('../third/eligible.json'),r=>r.name)).map(rs=>rs[0])
const archive=read('../third/current.json')
const normalize=text=>text.replace(/^\[mex [\da-f]{24}\]$/gmu,'[mex]')
const rows=[]
for(const {name,pr,kit,set} of samples){
 const label=kit+'-'+pr,base='../practice/cur50-'+label+'/'+pr+'-candidate/',next='../practice/'+prefix+'-'+label+'/'+pr+'-candidate/'
 if(!existsSync(resolve(dir,next+'trace.json')))continue
 const a=read(base+'trace.json'),b=read(next+'trace.json')
 for(const field of ['pr','kit','set','base','head','at','entriesSha','fileInfo','callTags','files','calls','denials'])assert.deepEqual(a[field],b[field],label+' '+field)
 assert.equal(a.productRev,previous)
 assert.equal(b.productRev,rev)
 assert.equal(b.hookSha,sha('release.exe'))
 assert.equal(b.cliSha,cli)
 assert.equal(sha(base+'calls.jsonl'),archive.find(x=>x.pr===pr&&x.name===name).sha)
 const inventory=resolve(SETS[set].entries.cur,kit,'entries.json')
 assert.equal(sha(inventory),b.entriesSha)
 const ev=evidence(b,gradedEntries(read(inventory)))
 assert.ok(!ev.reason)
 assert.deepEqual(ev.occurrences,b.evidence.occurrences)
 const calls=b.trace.length
 assert.equal(calls,a.trace.length)
 const changed=[]
 for(const [p,t] of [[base,a],[next,b]]){
  assert.deepEqual(t.trace,raw(p+'calls.jsonl').toString().trim().split('\n').map(l=>JSON.parse(l)))
  for(const c of t.trace){
   const d=decode(c.raw,c.event)
   assert.ok(!d.malformed)
   assert.equal(d.text,c.text)
  }
 }
 for(const c of b.trace){
  const old=a.trace[c.seq]
  for(const key of ['tag','event','rc','denied','blocked'])assert.deepEqual(c[key],old[key],label+' '+key+' '+c.seq)
  if(normalize(c.text)!==normalize(old.text))changed.push(c.seq)
 }
 const row={name,pr,calls,changed,sha:sha(next+'calls.jsonl'),prior:sha(base+'calls.jsonl'),tokens:[a.evidence.cost.hookTokens,ev.cost.hookTokens],sameEvidence:JSON.stringify(a.evidence.occurrences)===JSON.stringify(ev.occurrences),sameScores:JSON.stringify(a.scores)===JSON.stringify(b.scores)}
 rows.push(row)
 console.log(label,calls,'changes',changed.length,'tokens',row.tokens,'same evidence',row.sameEvidence,'same scores',row.sameScores)
}
const data={rev,previous,hook:sha('release.exe'),cli,rows}
console.log('matched',rows.length,'total calls',rows.reduce((s,r)=>s+r.calls,0))
if(rows.length===11){
 const out=resolve(dir,prefix+'.json')
 if(existsSync(out))assert.deepEqual(read(out),data)
 else writeFileSync(out,JSON.stringify(data,null,2),{flag:'wx'})
 assert.equal(rows.reduce((s,r)=>s+r.calls,0),434)
 assert.ok(rows.every(r=>r.changed.length===0&&r.sameEvidence&&r.sameScores&&r.tokens[0]===r.tokens[1]))
}
