import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {decode} from '../practice-lib.mjs'
import {tokens} from '../evidence.mjs'
import {sha} from './ask.mjs'
const root=import.meta.dirname
const run=path.resolve(root,'../practice/trial31')
const artifacts=path.resolve(root,'../../scratch/join')
const expected=[4897,2986,3623,3491,3882,4159,4195,4204,4240,4255,4390,8181,9625,4435]
const pair=[]
const key='mx_deepa01cbc88cd0ce4ef9b38c7502d151b1e'
const get=(pr,arm)=>path.join(run,pr+'-'+arm,'trace.json')
const arrived=fs.existsSync(path.join(run,'summary.json'))
const old=sha(fs.readFileSync(path.join(artifacts,'candidate7.exe')))
const current=sha(fs.readFileSync(path.join(artifacts,'candidate31.exe')))
const cli=fs.readFileSync(path.join(artifacts,'measure31.txt'),'utf8').match(/Hash +: ([0-9A-F]+)/g)[2].split(': ')[1].toLowerCase()
assert.notEqual(old,current)
for(const pr of expected){
 if(!['int','candidate'].every(arm=>fs.existsSync(get(pr,arm))))continue
 const [a,b]=['int','candidate'].map(arm=>JSON.parse(fs.readFileSync(get(pr,arm))))
 assert.deepEqual([a.pr,b.pr,a.hookSha,b.hookSha,a.cliSha,b.cliSha],[pr,pr,old,current,cli,cli])
 for(const k of ['v','set','kit','base','head','at','entriesSha','fileInfo','skipped','headMissing','productRev','callTags'])assert.deepEqual(a[k],b[k],pr+' '+k)
 for(const t of [a,b]){
  assert.ok(t.productRev.startsWith('00032bf2'))
  for(const c of t.trace){
   assert.ok(c.rc===0&&!c.error&&!c.malformed)
   assert.equal(decode(c.raw,c.event).text,c.text)
  }
 }
 const metrics=t=>({
  cost:t.trace.reduce((s,c)=>s+tokens(c.text),0),calls:t.trace.length,denials:t.denials.length,
  target:t.trace.filter(c=>c.text.includes(key)).map(c=>c.tag),
  early:t.evidence.occurrences.filter(o=>o.kind==='early').map(o=>o.id),
  scores:Object.fromEntries(Object.entries(t.scores).map(([f,r])=>[f,r.map(x=>[x.event,x.status])]))
 })
 const before=metrics(a),after=metrics(b)
 for(const f of ['claude','codex'])assert.deepEqual(before.scores[f].map(x=>x[0]),after.scores[f].map(x=>x[0]))
 const lost=before.early.filter(id=>!after.early.includes(id))
 const added=after.early.filter(id=>!before.early.includes(id))
 pair.push({pr,before,after,lost,added})
}
const total=key=>pair.map(x=>x[key]).reduce((s,t)=>{
 s.cost+=t.cost;s.calls+=t.calls;s.denials+=t.denials;s.reached+=+(t.target.length>0)
 for(const f of ['claude','codex'])s[f]+=t.scores[f].filter(([_,status])=>status==='early').length
 return s
},{cost:0,calls:0,denials:0,reached:0,claude:0,codex:0})
const result={before:total('before'),after:total('after'),count:pair.length,events:pair.reduce((s,x)=>s+x.before.scores.claude.length,0),otherChanges:pair.filter(x=>x.lost.length||x.added.some(id=>id!==key)).map(x=>x.pr),arrived}
console.log(result)
if(arrived){
 assert.equal(fs.readFileSync(path.join(artifacts,'measure31.txt'),'utf8'),fs.readFileSync(path.join(artifacts,'measure31-after.txt'),'utf8'))
 const rows=JSON.parse(fs.readFileSync(path.join(run,'summary.json')))
 const excluded=rows.filter(r=>r.reason).map(({pr,reason,arm})=>({pr,reason,arm}))
 assert.equal(new Set([...excluded,...pair].map(x=>x.pr)).size,expected.length)
 fs.writeFileSync(path.join(root,'delivery.json'),JSON.stringify({result,old,current,cli,pair,excluded},null,2))
}
