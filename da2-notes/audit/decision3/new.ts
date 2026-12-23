import { fixture, judgeRequest,runLearning,parseEntry,initialState,nativeRequest,snapshotNotes,gitReads } from './upgrade-helpers'
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync,writeFileSync,renameSync,existsSync } from 'node:fs'
import { join,dirname } from 'node:path'
import assert from 'node:assert/strict'
const pin='a341399765f8781ba5293f9ce4a24d77845c8c87', lab='../audit/decision3'
const tree=await gitReads.PinnedTree.open('../dev/repos/otel-python-contrib',pin)
assert.ok(tree)
const paths=Array.from(tree.paths())
const rows=JSON.parse(readFileSync('../audit/decision1/lookup2.json','utf8')).rows.filter(r=>r.hits.length).map(t=>({...t,code:paths.find(p=>p.startsWith(t.manifest.slice(0,-'pyproject.toml'.length)+'src/')&&p.endsWith('.py')&&!p.endsWith('__init__.py'))}))
assert.equal(rows.length,8)
const wanted=rows.flatMap(t=>[t.manifest,t.readme,t.code])
assert.ok(wanted.every(Boolean))
const f=fixture(),receipts=[]
const home=join(lab,process.env.LABEL??'state')
assert.ok(!existsSync(home))
mkdirSync(home)
console.log(f.root)
const digest=x=>createHash('sha256').update(x).digest('hex')
try{
 const contents=await tree.readMany(wanted)
 const files=new Map()
 for(const [i,n] of wanted.entries()){
  const b=contents[i]
  assert.ok(b)
  files.set(n,b)
  mkdirSync(dirname(join(f.root,n)),{recursive:true})
  writeFileSync(join(f.root,n),b)
 }
 for(const r of rows){assert.equal(digest(files.get(r.readme)),r.fileSha);assert.equal(digest(files.get(r.manifest)),r.manifestSha)}
 f.git('add','.');f.git('-c','commit.gpgsign=false','commit','-qm','OpenTelemetry pinned sources')
 const head=f.git('rev-parse','HEAD')
 await f.index()
 await runLearning({...f,head},async()=>{throw Error('unintended model')},{...initialState(),version:33,phase:'finish'})
 const notes=[...snapshotNotes(f.writer,f.project).files.values()].map(parseEntry)
 assert.equal(notes.length,8)
 await nativeRequest({...judgeRequest(f),action:'evaluate',store:true})
 const stages=['initial','cosmetic','reversal','missing','restored']
 for(const stage of stages){
  const dst=join(home,stage)
  for(const t of rows){
   const d=join(f.root,t.readme),b=files.get(t.readme)
   const current=stage==='reversal'?b.split('\n').slice(0,3).join('\n')+'\n.. note::\n\n   The proposed transfer has been cancelled.\n   This package is actively maintained here.\n   Submit new work in this repository.\n'+b.split('\n').slice(8).join('\n'):stage==='cosmetic'?b+'\n\n':b
   if(stage==='missing')renameSync(d,d+'.hold')
   else writeFileSync(d,current)
   for(const name of [t.readme,t.manifest,t.code]){
    if(stage==='missing'&&name===t.readme)continue
    mkdirSync(dirname(join(dst,name)),{recursive:true})
    writeFileSync(join(dst,name),readFileSync(join(f.root,name)))
   }
  }
  for(const t of rows)for(const agent of ['claude-code','codex']){
   const session='control-'+receipts.length,content=files.get(t.code).slice(0,1200)
   const text=agent==='codex'?f.hook(session,'PostToolUse',{tool_name:'exec_command',tool_use_id:session,tool_input:{command:'cat '+t.code},tool_response:'Exit code: 0\nOutput:\n'+content},agent)
     :f.hook(session,'PostToolBatch',{tool_calls:[{tool_name:'Read',tool_use_id:session,tool_input:{file_path:join(f.root,t.code)},tool_response:content}]},agent)
   const m=JSON.parse(text).hookSpecificOutput?.additionalContext??''
   assert.ok(!m.includes('Package guidance')||m.includes(t.readme+'#L4-L8'))
   receipts.push({stage,agent,code:t.code,readme:t.readme,shown:m.includes(t.readme+'#L4-L8'),text})
  }
  console.log(stage,receipts.filter(x=>x.stage===stage&&x.shown).length)
 }
 writeFileSync(join(home,'events.json'),JSON.stringify({pin,head,rows,receipts},null,2),{flag:'wx'})
}finally{f.close()}


