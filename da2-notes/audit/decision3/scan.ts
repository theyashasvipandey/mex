import { fixture, judgeRequest,runLearning,parseEntry,initialState,nativeRequest,snapshotNotes,reviewRows,gitReads } from './upgrade-helpers'
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import assert from 'node:assert/strict'
const pin='a341399765f8781ba5293f9ce4a24d77845c8c87'
const tree=await gitReads.PinnedTree.open('../dev/repos/otel-python-contrib',pin)
assert.ok(tree)
const paths=Array.from(tree.paths()), manifests=paths.filter(p=>/(^|\/)pyproject\.toml$/.test(p))
const rows=JSON.parse(readFileSync('../audit/decision1/lookup2.json','utf8')).rows
const targets=manifests.map(m=>{
 const root=m.slice(0,-'pyproject.toml'.length)
 const doc=paths.find(p=>p.startsWith(root)&&/^readme\.(md|rst)$/i.test(p.slice(root.length)))
 const code=['src/','tests/','test/'].map(d=>paths.find(p=>p.startsWith(root+d)&&p.endsWith('.py')&&!p.endsWith('__init__.py'))).filter(Boolean)
 const hit=rows.find(r=>r.manifest===m)?.hits[0]
 return {manifest:m,doc,code,expected:hit?'Package guidance · '+doc+'#L'+hit.start+'-L'+hit.end:null}
})
const wanted=Array.from(new Set(targets.flatMap(t=>[t.manifest,t.doc,...t.code]).filter(Boolean)))
const files=new Map()
const f=fixture()
console.log('fixture',f.root,manifests.length,wanted.length)
try{
 for(let i=0;i<wanted.length;i+=32){
  const chunk=wanted.slice(i,i+32)
  const bodies=await tree.readMany(chunk)
  for(const [j,name] of chunk.entries()){
    const body=bodies[j]
    if(!body){console.log('empty or absent',name);continue}
    files.set(name,body)
    mkdirSync(dirname(join(f.root,name)),{recursive:true})
    writeFileSync(join(f.root,name),body)
  }
 }
 for(const row of rows)for(const [key,sha] of [[row.manifest,row.manifestSha],[row.readme,row.fileSha]])assert.equal(createHash('sha256').update(files.get(key)).digest('hex'),sha,key)
 f.git('add','.')
 f.git('-c','commit.gpgsign=false','commit','-qm','Pinned package sample')
 const head=f.git('rev-parse','HEAD')
 const learn=version=>runLearning({...f,head},async()=>{throw Error('model')},{...initialState(),version,phase:'finish'})
 const notes=()=>[...snapshotNotes(f.writer,f.project).files.values()].map(parseEntry)
 const res=[]
 const send=(version,t,p,agent)=>{
  const sess=version+'-'+agent+'-'+res.length
  const start=performance.now()
  const out=agent==='codex'?f.hook(sess,'PostToolUse',{tool_name:'exec_command',tool_use_id:sess+'-read',tool_input:{command:'cat '+p},tool_response:'Exit code: 0\nOutput:\n'+files.get(p).slice(0,1400)},agent)
     :f.hook(sess,'PostToolBatch',{tool_calls:[{tool_name:'Read',tool_input:{file_path:join(f.root,p)},tool_response:files.get(p).slice(0,1400)}]},agent)
  const ms=Math.round(performance.now()-start)
  const expected=version===32?null:t.expected
  const ok=expected?out.includes(expected):!out.includes('Package guidance')
  res.push({agent,version,p,expected,ok,ms,out})
  if(!ok)console.log('miss',version,p,agent,out.slice(0,350))
 }
 await f.index()
 for(const v of [32,33]){
   const started=performance.now()
   const result=await learn(v)
   console.log('finish',v,result.summary,Math.round(performance.now()-started),notes().length)
   assert.deepEqual(notes().map(x=>x.text).sort(),v===32?[]:targets.map(t=>t.expected).filter(Boolean).sort())
   await nativeRequest({...judgeRequest(f),action:'evaluate',store:true})
   for(const t of targets)for(const p of t.code)if(files.has(p)&&(v===33||t.expected||rows.some(r=>r.manifest===t.manifest)||p.includes('util-http/')))for(const agent of ['claude-code','codex'])send(v,t,p,agent)
 }
 const dist=items=>[items.length,items.filter(x=>x.ok).length,...[.5,.95].map(q=>items.map(x=>x.ms).sort((a,b)=>a-b)[Math.floor(q*items.length)])]
 for(const v of [32,33])for(const agent of ['claude-code','codex'])for(const b of [true,false])console.log(v,agent,b,dist(res.filter(r=>r.agent===agent&&r.version===v&&!!r.expected===b)))
 console.log('example',res.find(x=>x.expected&&x.ok)?.out?.slice(0,550))
 writeFileSync(join(f.base,'outcomes.json'),JSON.stringify({pin,targets,res},null,2))
 assert.ok(res.every(r=>r.ok))
 assert.equal(new Set(res.filter(r=>r.expected).map(r=>r.expected)).size,8)
}finally{f.close()}

