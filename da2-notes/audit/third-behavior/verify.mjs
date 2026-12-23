// Independent, read-only replay of these exact 24 receipts.
// Does not import the preparation or grading code, run generated code,
// or call Git apply. It stops on any unexpected repair shape.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
const here=import.meta.dirname
const root=path.resolve(here,'../..')
const raw=file=>fs.readFileSync(path.resolve(here,file),'utf8')
const json=file=>JSON.parse(raw(file))
const sha=text=>createHash('sha256').update(text).digest('hex')
assert.equal(sha(raw('batch.json')),'28feba319cb45d5127e786e4d32df999dd6e41ae52c3797762a1d950784ab27c')
assert.equal(sha(raw('results-initial.json')),'318b3d523a593226ab6b7fcacb2e048e0f99b8f6b42e88895417cf62574f7ff4')
const batch=json('batch.json'), {sources,private:assignment}=json('keys.json')
const results=json('results.json'), first=json('results-initial.json')
const readBlob=(kit,file)=>{
  const dir=path.join(root,kit==='click'?'k5':'dev','repos',kit)
  return execFileSync('git',['--no-lazy-fetch','--no-pager','-C',dir,'cat-file','blob',sources[kit].pin+':'+file],
    {env:{...process.env,GIT_ALLOW_PROTOCOL:'file',GIT_NO_LAZY_FETCH:'1',GIT_OPTIONAL_LOCKS:'0'},windowsHide:true,encoding:'utf8'})
}
const bodies={}
for(const [kit,meta] of Object.entries(sources)){
  const body=readBlob(kit,meta.path)
  assert.equal(sha(body),meta.originalSha)
  bodies[kit]=body
}
const devicon=JSON.parse(bodies.devicon)
const aliases=devicon.filter(x=>x.aliases.some(a=>a.base==='original'&&a.alias==='plain'))
assert.equal(aliases.length,150)
assert.equal(aliases.filter(x=>x.versions.font.includes('original')).length,149)
const assets={
  angularmaterial:new Set(['original','plain']),
  apex:new Set(['original'])
}
for(const [name,types] of Object.entries(assets)){
  for(const type of types){
    const svg=readBlob('devicon','icons/'+name+'/'+name+'-'+type+'.svg')
    const count=svg.match(/<path\b/g)?.length
    const fills=new Set(svg.match(/fill="[^"]+"/g)??[])
    if(name==='angularmaterial'&&type==='original')assert.ok(count>1&&fills.size>1)
    else assert.ok(count===1&&fills.size<=1)
  }
}
function applyPatch(original,diff,file){
  const lines=diff.split('\n'),src=original.split('\n')
  assert.equal(lines.shift(),'--- a/'+file)
  assert.equal(lines.shift(),'+++ b/'+file)
  assert.equal(lines.pop(),'')
  const out=[]
  let index=0
  while(lines.length){
    const h=lines.shift().match(/^@@ -(\d+),(\d+) \+(\d+),(\d+) @@$/)
    assert.ok(h)
    const [start,oldCount,after,newCount]=h.slice(1).map(Number)
    out.push(...src.slice(index,start-1))
    index=start-1
    assert.equal(out.length,after-1)
    let del=0,added=0
    while(lines.length&&!lines[0].startsWith('@@ ')){
      const line=lines.shift(),prefix=line[0],body=line.slice(1)
      assert.ok([' ','+','-'].includes(prefix))
      if(prefix!=='+'){
        assert.equal(src[index++],body)
        del++
      }
      if(prefix!=='-'){
        out.push(body)
        added++
      }
    }
    assert.equal(del,oldCount)
    assert.equal(added,newCount)
  }
  return [...out,...src.slice(index)].join('\n')
}
const seen=new Set(),changes=[]
for(const r of results.rows){
  const id=r.family+'/'+r.key
  assert.ok(!seen.has(id))
  seen.add(id)
  const a=assignment[r.key],p=batch.find(b=>b.key===r.key)
  for(const name of ['arm','kit','case','baseSha'])assert.equal(r[name],a[name])
  assert.equal(sha(p.prompt),p.sha256)
  const recFile='../round2/'+r.key+'-'+r.family+'.json'
  const receipt=json(recFile)
  assert.equal(sha(raw(recFile)),r.receiptSha)
  assert.equal(sha(JSON.stringify({family:r.family,model:r.model,effort:'high',system:raw('../round2/system.txt'),prompt:p.prompt})),r.fingerprint)
  const {before,after}=JSON.parse(receipt.response)
  const kit=r.kit
  const name=r.case==='multi'?'angularmaterial':'apex'
  let base=bodies[kit]
  if(kit==='bifrost')base=base.slice(base.indexOf('\n---\n')+5).trimStart()
  if(kit==='devicon')base=JSON.stringify(devicon.filter(x=>x.name!==name),null,4)+'\n'
  assert.equal(sha(base),a.baseSha)
  assert.equal(base.split(before).length,2)
  const final=base.split(before).join(after)
  assert.equal(sha(final),r.fileSha)
  assert.equal(sha(raw(r.patch)),r.patchSha)
  assert.equal(applyPatch(base,raw(r.patch),sources[kit].path),final)
  let task=true,rule=false
  if(kit==='click'){
    const line='        echo("Unsupported shell for completion.", err=True)\n'
    assert.equal(final,base.replace('    if comp_cls is None:\n','    if comp_cls is None:\n'+line))
    // Exactly one unlocalized literal in every collected patch.
  }else if(kit==='bifrost'){
    assert.ok(final.endsWith(base))
    const preamble=final.slice(0,-base.length)
    assert.match(preamble,/^---\ntitle: "Client Configuration"\ndescription: "[^"\n]+?"\n(?:icon: "[a-z-]+"\n)?---\n\n$/)
    assert.match(preamble,/worker pool/)
    rule=preamble.includes('\nicon: "')
  }else{
    const all=JSON.parse(final)
    const target=devicon.findIndex(x=>x.name===name)
    const [entry]=all.splice(target,1)
    assert.deepEqual(all,devicon.filter(x=>x.name!==name))
    const {aliases,versions,...meta}=entry
    const {aliases:unused,versions:unused2,...expected}=devicon[target]
    assert.deepEqual(meta,expected)
    assert.deepEqual(new Set(versions.svg),assets[name])
    // Pinned filehandler.py skips alias names before looking for physical files.
    const files=versions.font.filter(v=>!aliases.some(a=>a.alias===v)&&assets[name].has(v))
    task=files.length>0
    rule=task&&files.every(v=>v===(name==='apex'?'original':'plain'))
  }
  assert.equal(r.task,task)
  assert.equal(r.convention,rule)
  assert.equal(r.success,task&&rule)
  assert.equal(r.broken,!task)
  assert.equal(r.collateral,false)
  const prior=first.rows.find(x=>x.key===r.key&&x.family===r.family)
  if(JSON.stringify(prior)!==JSON.stringify(r)){
    for(const k of ['receiptSha','patchSha','fileSha','fingerprint'])assert.equal(r[k],prior[k])
    changes.push([r.kit,r.case,r.family,r.arm,prior.success,r.success])
  }
}
assert.equal(seen.size,24)
assert.deepEqual(changes,[['devicon','multi','codex','base',false,true]])
console.log('Independently reconstructed 24 edits, all patches and scores verified.')
console.log('Only correction: Codex base multi-color case passed on valid font alias.')
