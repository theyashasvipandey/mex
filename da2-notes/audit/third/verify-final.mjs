// Offline verification of the final checkout, native revision and private evidence.
import path from 'node:path'
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {sha} from '../round2/ask.mjs'
const dir=import.meta.dirname,root=path.resolve(dir,'../..')
const bytes=f=>fs.readFileSync(path.resolve(root,f))
const read=f=>JSON.parse(bytes(f))
const log=f=>bytes('scratch/join/'+f+'.log').toString().replaceAll('\0','')
const git=(...args)=>execFileSync('git',['-C',path.resolve(root,'join'),...args],{encoding:'utf8',windowsHide:true}).trim()
const head='f9f82d1e01ed8f4c6b4a03d10468837e2d4744ad'
const cli='bf057ef28048be9adca463a0c715c1fb6d7c4de4cba2f97add12261ee816d31e'
const hook=read('audit/third/score.json').hookSha
assert.equal(git('rev-parse','HEAD'),head)
assert.equal(git('status','--porcelain'),'')
assert.equal(git('rev-parse','HEAD:native'),git('rev-parse','23caaf96:native'))
assert.equal(sha(bytes('join/dist/cli.js')),cli)
assert.equal(sha(bytes('scratch/join/candidate36.exe')),hook)
for(const row of [...read('audit/third/receipts.json').rows,...read('audit/third/quote-audit.json').extra]){
 const data=bytes('audit/round2/'+row.file)
 assert.equal(sha(data),row.sha)
 assert.equal(JSON.parse(data).fingerprint,row.fingerprint)
}
const logs=log('overnight')
const exited=(label,code=0)=>assert.ok(logs.includes(' '+label+' exit '+code),label+' not complete')
for(const l of ['preflight50','build50','typecheck50','vet38','go38','compile-strict43','linux-strict43','proof50','impact49'])exited(l)
for(const l of ['proof48red','doc49red'])exited(l,1)
assert.equal(log('go38').match(/^ok\s/gmu)?.length,38)
const timings={}
for(const [os,pattern,ok] of [['windows','strict43-',false],['linux','linux/checked43/timing-',true]]){
 const rows=timings[os]=[]
 for(let n=1;n<=3;n++){
  if(os==='windows')exited(pattern+n,1)
  const lines=log(pattern+n)
  assert.equal([...lines.matchAll(/strict rule passed=(true|false)/gu)].length,2)
  assert.equal(lines.split('strict rule passed='+ok).length,3)
  for(const [,c,p,b] of lines.matchAll(/counters=(true|false) runs=200 .*?p95=([\d.]+)ms.*?bare process .*?p95=([\d.]+)ms/gu)){
   assert.equal(+p<=17||+p-+b<=8,ok)
   rows.push({counters:c==='true',p95:+p,bare:+b})
  }
 }
 assert.equal(rows.length,6)
}
console.log('Verified receipts, builds, native source, timing and Go packages')
if(process.argv[2]==='preflight')process.exit(0)
exited('learn50');exited('verified50')
assert.equal(log('verified50').trim(),log('preflight50').trim())
assert.deepEqual(bytes('scratch/join/rev-ts50.txt').toString().trim().split(/\r?\n/u),[head,head])
const tests=log('learn50').match(/Test Files\s+(\d+) passed \(\d+\)\s+Tests\s+(\d+) passed \(\d+\)/u)
assert.ok(tests)
const rows=read('audit/third/current.json')
assert.equal(rows.length,11)
for(const row of rows){
 assert.equal(row.changed.length,0)
 assert.ok(row.identical)
 assert.equal(row.estimate[0],row.estimate[1])
 exited('cur50-'+row.name.slice(row.name.indexOf('-')+1)+'-'+row.pr)
}
const report={head,cli,hook,tracked:log('verified50').trim(),suites:+tests[1],tests:+tests[2],timings,replayed:rows.length,calls:rows.reduce((n,r)=>n+r.calls,0)}
console.log(JSON.stringify(report))
const file=path.resolve(dir,'verified.json')
if(fs.existsSync(file))assert.deepEqual(read('audit/third/verified.json'),report)
else fs.writeFileSync(file,JSON.stringify(report,null,2),{flag:'wx'})
