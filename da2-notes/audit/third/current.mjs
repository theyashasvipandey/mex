import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {decode} from '../practice-lib.mjs'
import {sha} from '../round2/ask.mjs'
import {SETS} from '../../nr/lib/sets.mjs'
import {evidence,gradedEntries} from '../evidence.mjs'
const dir=import.meta.dirname
const read=f=>JSON.parse(fs.readFileSync(path.resolve(dir,f)))
const samples=Object.values(Object.groupBy(read('eligible.json'),r=>r.name)).map(rs=>rs[0])
assert.equal(samples.length,11)
const scores=read('score.json')
const output=[],pending=[]
for(const {pr,kit,name,set} of samples){
 const label=kit+'-'+pr
 const folder='../practice/cur50-'+label
 if(!fs.existsSync(path.resolve(dir,folder,'summary.json'))){pending.push(label);continue}
 const [summary]=read(folder+'/summary.json')
 assert.equal(summary.reason,null)
 const previous=read('../practice/h36-'+label+'/'+pr+'-candidate/trace.json')
 const p=folder+'/'+pr+'-candidate/',current=read(p+'trace.json')
 for(const k of ['pr','kit','set','base','head','at','entriesSha','fileInfo','callTags','hookSha','files'])assert.deepEqual(current[k],previous[k],k+' '+label)
 const file=fs.readFileSync(path.resolve(SETS[set].entries.cur,kit,'entries.json'))
 assert.equal(sha(file),current.entriesSha)
 assert.equal(current.cliSha,'bf057ef28048be9adca463a0c715c1fb6d7c4de4cba2f97add12261ee816d31e')
 assert.equal(current.productRev,'f9f82d1e01ed8f4c6b4a03d10468837e2d4744ad')
 assert.equal(current.hookSha,scores.hookSha)
 const raw=fs.readFileSync(path.resolve(dir,p+'calls.jsonl'))
 assert.deepEqual(current.trace,raw.toString().trim().split('\n').map(x=>JSON.parse(x)))
 assert.equal(current.trace.length,previous.trace.length)
 assert.deepEqual(current.denials,[])
 const normalize=text=>text.replace(/^\[mex [\da-f]{24}\]$/gmu,'[mex]')
 const changed=[]
 for(const c of current.trace){
  const parsed=decode(c.raw,c.event)
  assert.ok(!parsed.malformed)
  assert.equal(c.text,parsed.text)
  const b=previous.trace[c.seq]
  assert.deepEqual([b.tag,b.event],[c.tag,c.event])
  if(normalize(c.text)!==normalize(b.text))changed.push({seq:c.seq,tag:c.tag,previous:b.text,current:c.text})
 }
 const ev=evidence(current,gradedEntries(JSON.parse(file)))
 assert.ok(!ev.reason)
 assert.deepEqual(current.evidence.occurrences,ev.occurrences)
 const identical=JSON.stringify(ev.occurrences)===JSON.stringify(previous.evidence.occurrences)
 const old=scores.replays.find(r=>r.name===name&&r.pr===pr)
 const row={name,pr,calls:current.trace.length,identical,changed,sha:sha(raw),earlier:old.sha,estimate:[old.estimated,ev.cost.hookTokens]}
 output.push(row)
 console.log(label,row.calls,identical,changed.length,row.estimate)
}
console.log('pending',pending.length,'calls',output.reduce((a,b)=>a+b.calls,0))
if(!pending.length){
 const file=path.resolve(dir,'current.json')
 if(fs.existsSync(file))assert.deepEqual(read(file),output)
 else fs.writeFileSync(file,JSON.stringify(output,null,2),{flag:'wx'})
}
