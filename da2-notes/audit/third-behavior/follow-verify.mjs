// Independent verifier for filtered Devicon prompt and response pairs.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
const run=process.argv[2]
assert.match(run,/^[a-z][a-z0-9-]{0,31}$/)
const read=f=>fs.readFileSync(path.resolve(import.meta.dirname,f),'utf8')
const json=f=>JSON.parse(read(f))
const digest=x=>createHash('sha256').update(x).digest('hex')
const dir='followups/'+run+'/'
const manifest=json(dir+'manifest.json'),orig=json('batch.json'),keys=json('keys.json')
for(const [file,sha] of Object.entries(manifest.archive))assert.equal(digest(read(file)),sha)
const prompts=[...orig,...json(dir+'batch.json'),...json(dir+'reviewer-batch.json')]
const review=manifest.reviewerKeeps
assert.deepEqual(manifest.common,review.claude.filter(x=>review.codex.includes(x)))
const results=json(dir+(process.argv[3]==='--include-reviewers'?'results-reviewers.json':'results.json'))
assert.equal(results.manifestSha,digest(read(dir+'manifest.json')))
const prior=json('results.json').rows
const git=(filename)=>execFileSync('git',['--no-lazy-fetch','--no-pager','-C',
  path.resolve(import.meta.dirname,'../../dev/repos/devicon'),'cat-file','blob',keys.sources.devicon.pin+':'+filename],
  {env:{...process.env,GIT_ALLOW_PROTOCOL:'file',GIT_NO_LAZY_FETCH:'1'},windowsHide:true,encoding:'utf8'})
const full=JSON.parse(git('devicon.json'))
const seen=new Set(),fresh=new Set()
for(const row of results.rows){
  const tuple=[row.label,row.case,row.family].join('/')
  assert.ok(!seen.has(tuple))
  seen.add(tuple)
  const before=orig.find(p=>keys.private[p.key].case===row.case&&keys.private[p.key].arm==='mex').prompt
  const base=orig.find(p=>keys.private[p.key].case===row.case&&keys.private[p.key].arm==='base').prompt
  const subset=row.label==='intersection'?manifest.common:review[row.label]
  assert.deepEqual(row.kept,subset)
  const expected=subset.length?before.split('\n').filter(line=>!line.includes('mx_deep')||subset.some(uid=>line.includes(uid))).join('\n'):base
  const p=prompts.find(x=>x.key===row.key)
  assert.equal(p.prompt,expected)
  assert.equal(digest(p.prompt),row.sha256)
  assert.equal(digest(p.prompt),p.sha256)
  const archive='../round2/'+p.key+'-'+row.family+'.json'
  const rec=json(archive)
  assert.equal(digest(read(archive)),row.receiptSha)
  assert.equal(digest(JSON.stringify({family:row.family,model:row.model,effort:'high',system:read('../round2/system.txt'),prompt:p.prompt})),rec.fingerprint)
  assert.equal(rec.fingerprint,row.fingerprint)
  if(!row.reusedOriginal)fresh.add(rec.fingerprint)
  if(!row.applied){
    assert.equal(row.success,false)
    console.log('Requires manual validation of rejected answer',tuple)
    continue
  }
  const name=row.case==='multi'?'angularmaterial':'apex'
  const i=full.findIndex(x=>x.name===name)
  const others=full.filter(x=>x.name!==name)
  const src=JSON.stringify(others,null,4)+'\n'
  const edit=JSON.parse(rec.response)
  assert.equal(src.split(edit.before).length,2)
  const repaired=src.split(edit.before).join(edit.after)
  assert.equal(digest(repaired),row.fileSha)
  const patch=read(dir+row.patch)
  assert.equal(digest(patch),row.patchSha)
  let pos=0
  const originalLines=src.split('\n'),out=[]
  for(const line of patch.trimEnd().split('\n').slice(2)){
    const h=line.match(/^@@ -([0-9]+),/)
    if(h){
      out.push(...originalLines.slice(pos,Number(h[1])-1))
      pos=Number(h[1])-1
    }else{
      if(line[0]!=='+')assert.equal(originalLines[pos++],line.slice(1))
      if(line[0]!=='-')out.push(line.slice(1))
    }
  }
  assert.equal([...out,...originalLines.slice(pos)].join('\n'),repaired)
  const rows=JSON.parse(repaired), [inserted]=rows.splice(i,1)
  assert.deepEqual(rows,others)
  for(const k of ['name','altnames','color','tags'])assert.deepEqual(inserted[k],full[i][k])
  assert.deepEqual(new Set(inserted.versions.svg),new Set(full[i].versions.svg))
  const files=inserted.versions.font.filter(v=>full[i].versions.svg.includes(v)&&!inserted.aliases.some(a=>a.alias===v))
  const okay=files.length>0&&files.every(v=>v===(name==='apex'?'original':'plain'))
  assert.equal(row.success,okay)
  for(const ref of prior.filter(x=>x.family===row.family&&x.case===row.case)){
    const cmp=ref.success?(okay?'both-pass':'loss'):(okay?'gain':'both-fail')
    assert.equal(row.comparisons[ref.arm],cmp)
  }
}
assert.equal(seen.size,4*(results.includedReviewers?Object.keys(manifest.arms).length:1))
assert.equal(fresh.size,results.newAttempts)
console.log('Verified',seen.size,'comparison rows,',fresh.size,'new model outputs.')
