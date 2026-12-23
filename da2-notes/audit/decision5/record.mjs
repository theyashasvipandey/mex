import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
process.chdir(import.meta.dirname)
const read=f=>fs.readFileSync(f,'utf8'),hash=f=>createHash('sha256').update(fs.readFileSync(f)).digest('hex')
const ask=(...args)=>execFileSync('git',['-C','../../join',...args],{encoding:'utf8'}).trim()
const current=ask('rev-parse','HEAD')
assert.ok(current.startsWith('a7922be8'))
assert.equal(ask('status','--porcelain'),'')
assert.equal(ask('diff','c3459bc3','HEAD','--','native'),'')
assert.equal(hash('personal.exe'),hash('confirmed.exe'))
assert.ok(read('share.out').includes('1627 passed (1627)'))
assert.ok(read('verify.out').includes('types 0')&&read('verify.out').includes('vet 0'))
for(const job of ['allgo','verify','share','gitcheck','identity','budget','startup','personal','followclaude','followcodex','claude','codex'])assert.match(read(job+'.out').trim(),/result 0$/)
const timing=read('timing.out')
assert.equal((timing.match(/strict rule passed=true/g)||[]).length,6)
assert.equal((timing.match(/strict rule passed=false/g)||[]).length,6)
assert.ok(timing.includes('Windows result 1')&&timing.includes('WSL result 0'))
const results=JSON.parse(read('results.json'))
assert.deepEqual(Object.keys(results).sort(),['base','before','linked','personal','trail'])
assert.equal(Object.values(results).reduce((s,r)=>s+r.n,0),40)
const files='report.md engineering.md manual.md authority.json results.json edits.json trials.csv protocol.md test-method.md follow-method.md test-plan.json test-scores.json test-sealed.json follow-plan.json follow-scores.json follow-sealed.json audit.mjs binding.json before.exe candidate.exe linked.exe final.exe personal.exe confirmed.exe share.out full.ps1 verify.out allgo.out identity.out budget.out php-final.json census2.go budget.go startup.out timing.out profile-samples.json profile.py after.ps1 gitcheck.out share-check.ts'.split(' ')
for(const row of Object.values(JSON.parse(read('edits.json'))))for(const f of ['receipt.json','plan.json','events.ndjson'])files.push('sessions/'+row.key+'/'+f)
const m={current,hashes:Object.fromEntries(files.map(f=>[f,hash(f)]))}
if(fs.existsSync('manifest.json'))assert.deepEqual(JSON.parse(read('manifest.json')),m)
else fs.writeFileSync('manifest.json',JSON.stringify(m,null,2),{flag:'wx'})
console.log('Verified',files.length,'files',current,'Windows timing open')
