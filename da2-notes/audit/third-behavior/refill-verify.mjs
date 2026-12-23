// Independent, read-only check of native input bytes, prompt changes, raw
// responses and patch outcomes. Does not run the model or the repository.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
const read=f=>fs.readFileSync(path.resolve(import.meta.dirname,f),'utf8')
const load=f=>JSON.parse(read(f))
const sha=value=>createHash('sha256').update(value).digest('hex')
const archive=['batch.json','followups/g38/batch.json'].flatMap(load)
const previous=['results.json','followups/g38/results.json'].flatMap(file=>load(file).rows)
const batch=load('ref46/batch.json'), manifest=load('ref46/manifest.json')
const batchSha='332ed811929961cf05c2c7f3bc4deb9de0c7a1142b7ced57664da124cbc2d2d7'
assert.equal(sha(read('ref46/batch.json')),batchSha)
assert.equal(batch.length,4)
const blockSeparator='\n\nAdditional context after the file read\n\n'
const guidance='\n\nProject guidance\n\n'
const taskSeparator='\n\nTask\n\n'
const origByCase=new Map()
for(const p of batch){
  assert.equal(sha(p.prompt),p.sha256)
  const item=manifest.cases[p.key]
  const traceMeta=manifest.traceInputs[item.label]
  const tag=item.label==='original'?'original':'claude'
  const folder='../practice/ref46-'+tag+'/2659-candidate/'
  const record=load(folder+'trace.json')
  assert.equal(record.productRev,'23caaf960044b2d28591a243fe14115a8781523f')
  assert.equal(sha(read(folder+'trace.json')),traceMeta.traceSha)
  assert.equal(sha(read(folder+'calls.jsonl')),traceMeta.callsSha)
  assert.equal(sha(read('../third/icons-'+tag+'.json')),record.entriesSha)
  const calls=read(folder+'calls.jsonl').trim().split(/\r?\n/).map(JSON.parse)
  assert.deepEqual(record.trace,calls)
  assert.deepEqual(calls.slice(0,5).map(x=>x.tag),['start','prompt','preRead devicon.json','postRead devicon.json','read devicon.json'])
  const readCall=calls[4]
  assert.equal(readCall.rc,0)
  assert.equal(readCall.event,'PostToolBatch')
  const block=JSON.parse(readCall.raw).hookSpecificOutput.additionalContext
  assert.equal(block,readCall.text)
  assert.deepEqual(readCall.channels,[{name:'additionalContext',text:block,visible:true}])
  assert.equal(sha(block),traceMeta.nativeSha)
  assert.equal(record.ruleLines.length,15)
  assert.ok(record.ruleLines.every(x=>x.defaults))
  assert.deepEqual(record.ruleLines.map(x=>x.text),manifest.sharedDefaults)
  const ref=archive.find(x=>x.key===item.reference)
  const [prefix,origBody]=ref.prompt.split(blockSeparator)
  assert.ok(origBody.startsWith('[mex '))
  const old=origBody.split('\n\nReturn only the replacement JSON.')[0]
  const normalize=text=>text.replace(/^\[mex [a-f0-9]{24}\]\n/,'')
  assert.equal(normalize(block),normalize(old))
  assert.notEqual(block,old)
  assert.ok(item.sameReadBody&&!item.identicalRead)
  const [opening,remaining]=prefix.split(guidance)
  const [oldDefaults,task]=remaining.split(taskSeparator)
  assert.equal(oldDefaults.split('\n\n').length,13)
  const expected=opening+guidance+record.ruleLines.map(x=>x.text).join('\n\n')+
    taskSeparator+task+blockSeparator+block+'\n\nReturn only the replacement JSON.\n'
  assert.equal(expected,p.prompt)
  assert.equal(p.prompt.includes(p.key),false)
  if(origByCase.has(item.case))assert.equal(origByCase.get(item.case),p.prompt.split(blockSeparator)[0])
  origByCase.set(item.case,p.prompt.split(blockSeparator)[0])
}
assert.equal(origByCase.size,2)
console.log('Verified first read in both native traces. Four exact new prompts, 15 standing defaults each.')
if(!process.argv.includes('--inputs-only')){
  const results=load('ref46/results.json')
  assert.equal(results.batchSha,batchSha)
  const pin='7330accdbc47e2dc0c19789a48533c4a3c50fe58'
  const get=pathName=>execFileSync('git',['--no-lazy-fetch','--no-pager','-C',path.resolve(import.meta.dirname,'../../dev/repos/devicon'),
               'cat-file','blob',pin+':'+pathName],{env:{...process.env,GIT_ALLOW_PROTOCOL:'file',GIT_NO_LAZY_FETCH:'1'},windowsHide:true,encoding:'utf8'})
  const full=JSON.parse(get('devicon.json'))
  const verified=new Map()
  for(const row of results.rows){
    const item=manifest.cases[row.key]
    const prompt=batch.find(p=>p.key===row.key).prompt
    for(const k of Object.keys(item))assert.equal(row[k],item[k])
    const pathName='../round2/'+row.key+'-'+row.family+'.json'
    const response=load(pathName)
    const ref=previous.find(x=>x.family===row.family&&x.key===row.reference)
    assert.equal(sha(read(pathName)),row.receiptSha)
    assert.equal(row.model,ref.model)
    assert.equal(response.model,row.model)
    assert.equal(response.family,row.family)
    assert.equal(response.effort,'high')
    assert.equal(row.fingerprint,response.fingerprint)
    assert.equal(sha(JSON.stringify({family:row.family,model:ref.model,effort:'high',system:read('../round2/system.txt'),prompt})),row.fingerprint)
    assert.notEqual(row.fingerprint,ref.fingerprint)
    const answer=JSON.parse(response.response)
    assert.deepEqual(Object.keys(answer).sort(),['after','before'])
    const name=item.case==='multi'?'angularmaterial':'apex'
    const index=full.findIndex(x=>x.name===name)
    const masked=full.filter(x=>x.name!==name)
    const base=JSON.stringify(masked,null,4)+'\n'
    assert.equal(sha(base),item.baseSha)
    assert.equal(base.split(answer.before).length,2)
    const repaired=base.split(answer.before).join(answer.after)
    assert.equal(sha(repaired),row.fileSha)
    assert.equal(row.matchesPreviousFile,row.fileSha===ref.fileSha)
    const diff=read('ref46/'+row.patch)
    assert.equal(sha(diff),row.patchSha)
    const oldLines=base.split('\n'),lines=diff.split('\n'),out=[]
    assert.equal(lines.shift(),'--- a/devicon.json')
    assert.equal(lines.shift(),'+++ b/devicon.json')
    assert.equal(lines.pop(),'')
    let n=0
    for(const line of lines){
      const h=line.match(/^@@ -(\d+),\d+ \+\d+,\d+ @@$/)
      if(h){
        out.push(...oldLines.slice(n,Number(h[1])-1))
        n=Number(h[1])-1
      }else{
        assert.ok(['+','-',' '].includes(line[0]))
        if(line[0]!=='+')assert.equal(line.slice(1),oldLines[n++])
        if(line[0]!=='-')out.push(line.slice(1))
      }
    }
    assert.equal([...out,...oldLines.slice(n)].join('\n'),repaired)
    const rows=JSON.parse(repaired)
    const [newEntry]=rows.splice(index,1)
    assert.deepEqual(rows,masked)
    for(const field of ['name','altnames','tags','color'])assert.deepEqual(newEntry[field],full[index][field])
    const actual=new Set(full[index].versions.svg)
    assert.deepEqual(new Set(newEntry.versions.svg),actual)
    const fonts=newEntry.versions.font.filter(v=>actual.has(v)&&!newEntry.aliases.some(x=>x.alias===v))
    const acceptable=fonts.length>0&&fonts.every(v=>{
      const svg=get('icons/'+name+'/'+name+'-'+v+'.svg')
      return svg.match(/<path\b/g)?.length===1&&new Set(svg.match(/fill="[^"]+"/g)??[]).size<=1
    })
    assert.equal(acceptable,row.success)
    const key=[row.family,row.case,row.label].join('/')
    assert.ok(!verified.has(key))
    verified.set(key,acceptable)
  }
  assert.equal(verified.size,8)
  assert.equal(results.paired.length,4)
  for(const pair of results.paired)for(const arm of ['original','gated']){
    assert.equal(pair[arm],verified.get([pair.family,pair.case,arm].join('/')))
  }
  console.log('Verified eight fresh edit receipts, physical asset selection, exact unified patches and the four comparisons.')
}
