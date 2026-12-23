import fs from 'node:fs'
import path from 'node:path'
import {createHash} from 'node:crypto'
import {spawnSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {privateEnv,decode} from '../practice-lib.mjs'
import {tokens} from '../evidence.mjs'
import {DatabaseSync} from 'node:sqlite'
const root=import.meta.dirname
const tasks={
hono:[
['adapter','src/helper/adapter/index.ts','Add support for a new runtime adapter for the Ant runtime. Decide where its implementation and runtime types should live.'],
['callback','src/context.ts','Update the Context json and text helpers to support new status information while keeping callback usage working.'],
['request','src/request.ts','Fix reading a HonoRequest body as text then arrayBuffer and formData on the same request. Decide what to cache.'],
['signals','src/jsx/base.ts','Add a small piece of client-side interactivity in Hono JSX, updating a counter when the user clicks.'],
['cookies','src/utils/cookie.ts','Update the signed cookie utility to prevent a valid signature from being reused under a different name.'],
['router','src/router/reg-exp-router/router.ts','Handle a new optional path shape in RegExpRouter. Decide what to do for a path that cannot be represented.'],
['url','src/utils/url.ts','Add a URL helper and adjust getPath handling of encoded characters. Decide where to put tests.'],
['csrf','src/middleware/csrf/index.ts','Review the isAllowedOrigin helper in the CSRF middleware for type and style consistency.'],
['middleware','src/middleware/cache/index.ts','Add an optional request header setting to the cache middleware. Decide its name, default and documentation.'],
['contribute','docs/CONTRIBUTING.md','I am an external contributor. How do I submit a proposed change to this project after using AI to write the code?']
],
novu:[
['tenancy','apps/api/src/app/subscribers-v2/dtos/context-keys-query.dto.ts','Resolve tenancy for a new subscriber lookup. Decide how to pass tenant information through the request.'],
['subscriber','apps/api/src/app/subscribers-v2/subscribers.controller.ts','Add a new endpoint for subscriber preferences to the v2 subscriber API. Plan validation and access checks.'],
['fetch','apps/api/src/app/subscribers-v2/usecases/get-subscriber/get-subscriber.usecase.ts','Adjust the get subscriber use case to include a new optional property in the subscriber response.'],
['query','libs/dal/src/repositories/subscriber/subscriber.repository.ts','Change the subscriber repository search query to handle a new filter. Keep the lookup efficient and isolated to the correct environment.'],
['trigger','libs/application-generic/src/usecases/trigger-event/trigger-event.usecase.ts','Add a new check when triggering a workflow event. Decide where to do the validation and how to handle failure.'],
['workflow','apps/api/src/app/workflows-v2/workflow.controller.ts','Change the workflow v2 controller to allow an optional request field when creating a workflow.'],
['inbox','apps/api/src/app/inbox/inbox.controller.ts','Add a new inbox endpoint for filtering notifications and decide how to enforce authentication.'],
['template','libs/dal/src/repositories/notification-template/notification-template.repository.ts','Update the notification template repository to look up the latest version by workflow identifier.'],
['dashboard','apps/dashboard/src/components/command-palette/commands/workflow-commands.tsx','Add an action to the dashboard command palette to navigate to the workflow editor.'],
['contribute','CONTRIBUTING.md','I am an external contributor. How do I submit a proposed change to this project after using AI to write the code?']
]}
const [repo,rev,tag='smoke']=process.argv.slice(2)
assert.ok(['beta','candidate'].includes(rev)&&tasks[repo]&&/^\w+$/.test(tag))
const saved=process.argv[5]||rev
assert.ok(saved===rev||saved==='beta'&&rev==='candidate')
const ws=path.join(root,repo),src=path.join(root,(saved==='beta'&&repo==='hono'?'rerun-':'')+saved+'-'+repo+'-claude-code'),dist=path.join(root,rev)
const results=JSON.parse(fs.readFileSync(path.join(src,'results.json')))
const area=path.join(root,tag+'-'+rev+'-'+repo)
fs.mkdirSync(area)
const d=Object.fromEntries(['home','user','tmp','local','claude','codex','copilot'].map(k=>[k,path.join(area,k)]))
for(const p of Object.values(d))fs.mkdirSync(p)
fs.cpSync(path.join(src,'home','.mex'),path.join(d.home,'.mex'),{recursive:true})
fs.writeFileSync(path.join(d.home,'.mex','location'),path.join(d.home,'.mex').toLowerCase())
const hook=path.join(dist,'mex-hook.exe'),env=privateEnv(d,hook,path.join(dist,'node_modules'))
const proc=(cmd,args,input)=>spawnSync(cmd,args,{cwd:ws,env,input,encoding:'utf8',windowsHide:true,timeout:90000,maxBuffer:64<<20})
const git=()=>proc('C:\\Program Files\\Git\\cmd\\git.exe',['status','--porcelain']).stdout.trim()
assert.equal(git(),'')
const sha=t=>createHash('sha256').update(t).digest('hex')
const traces=[]
if(tag.startsWith('stage')){
 for(const args of [['index','--workers','0','--json']]){
   const s=proc(process.execPath,[path.join(dist,'dist','cli.js'),...args]);console.log(s.status,s.stdout.slice(-230),s.stderr.slice(-180));assert.equal(s.status,0)
 }
 const pid=JSON.parse(fs.readFileSync(path.join(d.home,'.mex','hook-checkouts',fs.readdirSync(path.join(d.home,'.mex','hook-checkouts'))[0]))).project_id
 const res=proc(hook,['--check-stage',pid,ws]);console.log(res.status,res.stdout.slice(-300),res.stderr.slice(-200));assert.equal(res.status,0)
}
let seq=0
const additional=fs.existsSync(path.join(root,repo+'-edits.json'))?JSON.parse(fs.readFileSync(path.join(root,repo+'-edits.json'))):[]
for(const [id,f,prompt,edit] of [...tasks[repo],...additional]){
 const file_path=path.join(ws,f),srcText=fs.readFileSync(file_path,'utf8')
 const content=srcText.split('\n').slice(0,180).join('\n').slice(0,13500)
 const calls=[],sid='mexbench-'+repo+'-'+id,transcript=path.join(d.tmp,sid+'.jsonl')
 fs.writeFileSync(transcript,'')
 const call=(ev,extra)=>{
  const t=Date.now(),r=proc(hook,['claude-code',ev],JSON.stringify({session_id:sid,cwd:ws,hook_event_name:ev,transcript_path:transcript,permission_mode:'default',...extra}))
  const raw=r.stdout||'',out=decode(raw,ev)
  calls.push({ev,ms:Date.now()-t,rc:r.status,stderr:r.stderr,raw,...out,est:tokens(out.text)})
  if(r.status!==0||out.malformed||r.stderr)console.log(id,ev,r.status,r.stderr?.slice(0,120),raw.slice(0,120))
 }
 const read={tool_name:'Read',tool_input:{file_path,offset:1,limit:content.split('\n').length},tool_use_id:'toolu_r1'}
 call('SessionStart',{source:'startup',model:'claude-sonnet-5-5'})
 call('UserPromptSubmit',{prompt})
 call('PreToolUse',read)
 call('PostToolUse',{...read,tool_response:{type:'text',file:{filePath:file_path,content}}})
 call('PostToolBatch',{tool_calls:[{...read,tool_response:content}]})
 if(edit){
    assert.equal(srcText.split(edit.old_string).length,2)
    call('PreToolUse',{tool_name:'Edit',tool_input:{file_path,...edit},tool_use_id:'toolu_e1'})
 }
 console.log(id,calls.map(c=>c.est).join(','),calls.some(c=>c.denied||c.blocked)?'DENY':'')
 traces.push({id,f,prompt,content:sha(content),edit,calls})
}
assert.equal(git(),'')
if(rev!==saved){
 const digest=p=>fs.readdirSync(p,{recursive:true}).filter(f=>f.endsWith('.md')).map(f=>f+':'+sha(fs.readFileSync(path.join(p,f)))).sort()
 const orig=digest(path.join(src,'home/.mex/projects')),after=digest(path.join(d.home,'.mex/projects'))
 assert.deepEqual(orig,after)
 assert.equal(orig.length,results.entries.length)
 console.log('same notes',orig.length)
}
fs.writeFileSync(path.join(area,'traces.json'),JSON.stringify(traces,null,2))
