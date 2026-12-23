import {fixture,judgeRequest,nativeRequest,parseEntry,snapshotNotes,gitReads} from './helpers'
import {propose} from '../../join/src/knowledge/gate'
import {readPackageNotices as previous} from './previous'
import {readPackageNotices as current} from '../../join/src/learn-deeper/package-notices'
import {execFileSync} from 'node:child_process'
import {join,dirname} from 'node:path'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const then='a341399765f8781ba5293f9ce4a24d77845c8c87',base='c89544601e28422a74daa19e279a99c2cf002d83'
const repo='../scratch/nr/git/dev-otel-python-contrib.git'
const dir='util/opentelemetry-util-genai/'
const manifest=dir+'pyproject.toml',doc=dir+'README.rst',code=dir+'src/opentelemetry/util/genai/_inference_invocation.py',test=dir+'tests/test_handler_metrics.py'
const git=(...args)=>execFileSync('git',['-C',repo,...args],{encoding:'utf8'})
const old=process.env.MEX_PROBE_RELEASE==='1'
const tree=await gitReads.PinnedTree.open('../dev/repos/otel-python-contrib',then)
const found=await (old?previous:current)(tree,{origin:{host:'github.com',slug:'open-telemetry/opentelemetry-python-contrib'},until:'2026-05-23T00:00:00.000Z'})
const candidate=found.proposals.find(p=>p.source.ref===doc)
assert.ok(candidate&&found.complete)
const f=fixture()
console.log('fixture',f.base,old?'prior':'scoped')
const write=(name,bytes)=>{mkdirSync(dirname(join(f.root,name)),{recursive:true});writeFileSync(join(f.root,name),bytes)}
const populate=async(sha)=>{
 for(const p of [manifest,doc,code,test])write(p,git('show',sha+':'+p))
 f.git('add','util')
 f.git('-c','commit.gpgsign=false','commit','-qm','Fixture '+sha)
 await f.index()
}
try{
 await populate(then)
 const [r]=await propose([candidate],{home:f.home,projectPath:f.checkout})
 assert.ok(r.status==='accepted',JSON.stringify(r))
 const [note]=[...snapshotNotes(f.writer,f.project).files.values()].map(parseEntry)
 console.log(note.mex.checks.map(x=>x.kind),note.text)
 const rows=[]
 const send=async(step,bodies,expected)=>{
  await nativeRequest({...judgeRequest(f),action:'evaluate',store:true})
  for(const path of [code,test])for(const agent of ['claude-code','codex']){
   const session=agent+'-'+rows.length,body=git('show',bodies+':'+path).slice(0,1400)
   const out=agent==='codex'?f.hook(session,'PostToolUse',{tool_name:'exec_command',tool_use_id:session+'-read',tool_input:{command:'cat '+path},tool_response:'Exit code: 0\nOutput:\n'+body},agent)
    :f.hook(session,'PostToolBatch',{tool_calls:[{tool_name:'Read',tool_input:{file_path:join(f.root,path)},tool_response:body}]},agent)
   rows.push({step,agent,path,expected,out,ok:out.includes(candidate.text)===expected})
  }
 }
 await send('May learning tree',then,true)
 assert.equal(git('show',then+':'+doc),git('show',base+':'+doc))
 assert.ok(git('show',base+':'+manifest).startsWith(git('show',then+':'+manifest)))
 await populate(base)
 await send('August PR 4987 base',base,!old)
 const cfg=git('show',base+':'+manifest)
 write(manifest,cfg.replace('README.rst','OTHER.rst'))
 await send('redirect',base,false)
 write(manifest,cfg.replace('name = "opentelemetry-util-genai"','name = "another-project"'))
 await send('renamed',base,false)
 write(manifest,cfg)
 write(doc,'\n'+git('show',base+':'+doc))
 await send('shifted',base,false)
 for(const [step,items] of Object.entries(Object.groupBy(rows,r=>r.step)))console.log(step,items.filter(r=>r.out.includes(candidate.text)).length,items.filter(r=>r.ok).length)
 writeFileSync(join(f.base,'historical.json'),JSON.stringify({old,then,base,rows},null,2))
 assert.ok(rows.every(r=>r.ok))
}finally{f.close()}
