import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
process.chdir(import.meta.dirname)
const read=f=>JSON.parse(fs.readFileSync(f)),sha=b=>createHash('sha256').update(b).digest('hex'),hash=f=>sha(fs.readFileSync(f))
const base=read('test-context.json')
const normalize=s=>s.replace(/\[mex [0-9a-f]{24}\]/gu,'[mex]')
const out={},checks={}
for (const [id,t] of Object.entries(read('input.json'))){
 const d=read(id+'.json')
 const [start,end]=d.firstRange
 const text=d.files[d.first].split('\n').slice(start-1,end).join('\n')+'\n'
 for(const [n,bin] of [['a4','final'],['a5','personal']]){
  const r=read(n+t.kit+'/result.json')
  assert.equal(r.hook,hash(bin+'.exe'))
  assert.equal(r.pin,d.pin)
  assert.equal(r.entries,read('a3'+t.kit+'/result.json').entries)
  const x=r.results.find(q=>q.id===id)
  assert.ok(x.exactFile&&x.calls.length===5)
  assert.equal(sha(text),x.content)
  for(const c of x.calls)assert.ok(c.rc===0&&!c.error&&!c.malformed&&!c.denied&&!c.blocked&&!c.stderr)
  const join=arr=>arr.map(e=>e.text).filter(Boolean).join('\n')
  const actual={prefix:join(x.calls.slice(0,2)),extra:join(x.calls.slice(2))}
  assert.equal(normalize(actual.prefix),normalize(base[id].linked.prefix))
  const expected=normalize(base[id].linked.extra)
  assert.ok(expected.includes(id.startsWith('badge')?'#527':'#7691'))
  assert.equal(normalize(actual.extra),n==='a4'?expected:expected.replaceAll('[advisory from PR','[personal advisory from PR'))
  checks[id+n]={version:r.hook,pin:r.pin,cli:r.cli,entries:r.entries,first:x.content}
  if(n==='a5')out[id]={personal:actual}
 }
}
fs.writeFileSync('follow-context.json',JSON.stringify(out,null,2),{flag:'wx'})
fs.writeFileSync('binding.json',JSON.stringify(checks,null,2),{flag:'wx'})
console.log('verified intermediate and final project replays')
