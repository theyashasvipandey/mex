import { readFileSync,existsSync,writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import { decode } from '../practice-lib.mjs'
import { SETS } from '../../nr/lib/sets.mjs'
const path=f=>resolve(import.meta.dirname,f)
const raw=f=>readFileSync(path(f))
const json=f=>JSON.parse(raw(f))
const sha=f=>createHash('sha256').update(raw(f)).digest('hex')
const kit='otel-python-contrib', original=resolve(SETS.dev.entries.cur,kit,'entries.json')
const full=json('mix.json'), old=json(original)
assert.equal(old.length,96)
assert.deepEqual(full.slice(0,-1),old)
assert.equal(full.length,old.length+1)
const id=full.at(-1).mex.id
assert.equal(id,'mx_deepc85e7d05c29444407e6bd44b9701ad9d')
const normalize=text=>text.replace(/^\[mex [\da-f]{24}\]$/gmu,'[mex]')
const all=t=>t.trace.flatMap(c=>normalize(c.text).split('\n').filter(l=>l&&l!=='[mex]').map(line=>({line,seq:c.seq})))
function check(label,rev,exe){
 const traces=['stock','augmented'].map(arm=>{
  const dir='../practice/'+label+'-'+arm+'-4987/4987-candidate/'
  const t=json(dir+'trace.json')
  assert.equal(t.productRev,rev)
  assert.equal(t.hookSha,sha(exe))
  assert.equal(t.cliSha,sha('../../join/dist/cli.js'))
  assert.equal(t.entriesSha,sha(arm==='stock'?original:'mix.json'))
  assert.equal(t.base,'c89544601e28422a74daa19e279a99c2cf002d83')
  assert.equal(t.calls,19)
  assert.equal(t.trace.length,19)
  assert.ok(!t.evidence.reason && !t.denials.length)
  assert.deepEqual(t.trace,raw(dir+'calls.jsonl').toString().trim().split('\n').map(l=>JSON.parse(l)))
  t.trace.forEach((c,i)=>{
   const d=decode(c.raw,c.event)
   assert.ok(!c.malformed&&!d.malformed&&!c.denied&&!c.error&&!c.stderr&&!c.blocked)
   assert.equal(c.seq,i)
   assert.equal(c.rc,0)
   assert.equal(c.text,d.text)
  })
  return {t,callsSha:sha(dir+'calls.jsonl')}
 })
 const [a,b]=traces.map(e=>e.t)
 for(const field of ['pr','kit','set','base','head','at','fileInfo','callTags','files','calls','denials'])assert.deepEqual(a[field],b[field],label+' '+field)
 const diffs=[]
 for(const c of b.trace){
  const s=a.trace[c.seq]
  for(const key of ['tag','event','target','rc','denied','blocked'])assert.deepEqual(c[key],s[key],label+' '+key+' '+c.seq)
  if(normalize(c.text)!==normalize(s.text)) diffs.push(c.seq)
 }
 const before=all(a),after=all(b)
 const sent=after.filter(x=>x.line.includes(id))
 assert.equal(sent.length,1)
 assert.ok(sent[0].line.includes('Package guidance · util/opentelemetry-util-genai/README.rst#L4-L8'))
 const firstWrite=b.trace.find(c=>/^pre(Write|Edit) /.test(c.tag)).seq
 const seq=sent[0].seq
 assert.equal(b.trace[seq].event,'PostToolBatch')
 assert.ok(seq<firstWrite)
 assert.equal(firstWrite,8)
 const unmatched=after.slice(),lost=[],moved=[]
 for(const {line,seq} of before){
   const index=unmatched.findIndex(x=>x.line===line)
   if(index===-1){lost.push({line,seq});continue}
   const [x]=unmatched.splice(index,1)
   if(x.seq!==seq)moved.push({line,from:seq,to:x.seq})
 }
 const summary={rev,binary:a.hookSha,cli:a.cliSha,base:a.base,calls:traces.map(x=>x.callsSha),inventories:[a.entriesSha,b.entriesSha],diffs,firstWrite,notice:seq,read:b.trace[seq].target,tokens:traces.map(x=>x.t.evidence.cost.hookTokens),moved,lost,added:unmatched}
 console.log(label,JSON.stringify({...summary,calls:undefined,binary:undefined,rev:undefined,cli:undefined,inventories:undefined}))
 const out=path(label+'-pr.json')
 if(existsSync(out))assert.deepEqual(json(out),summary)
 else writeFileSync(out,JSON.stringify(summary,null,2)+'\n',{flag:'wx'})
 return traces
}
const early=check('loc52','ec066b37c4742dbf1700f92da81a6e2945846c10','scoped.exe')
if(process.argv.includes('--first'))process.exit(0)
const late=check('loc53','0a65bd1295ac681017b8ae8fc06b4401ba58df8a','ordered.exe')
assert.deepEqual(all(early[0].t),all(late[0].t))
console.log('Baseline messages unchanged across builds')
