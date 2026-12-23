import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {spawnSync} from 'node:child_process'
import {runDirs} from '../../nr/lib/state.mjs'
import {privateEnv,git,fileIn,decode} from '../practice-lib.mjs'
import {load,save,digest,sha} from '../outcome-16/grade.mjs'
process.chdir(import.meta.dirname)
const [tag,bin,pin,ids,clock]=process.argv.slice(2),hook=path.resolve(bin),file='holdout/cases.json'
assert.equal(digest(file),'708d1df6dd9cdd419cd6d8bb492a682dd64503f9d3dddc71363f69396773c0f0')
assert.equal(digest(hook),pin)
assert.match(tag,/^[a-z0-9-]+$/)
const base=path.resolve(tag)
fs.mkdirSync(base)
const results=[]
for(const q of load(file)){
 const {id,repo,prompt,negative,start,end,target,raw:content}=q
 if(ids&&!ids.includes(id))continue
 const parent=path.resolve(({h01:'click1',h02:'sql1',h03:'sql2',h04:'otel1',h05:'otel2',h06:'otel3'})[id])
 const stage=load(path.join(parent,'ready.json')),ws=stage.ws
 assert.equal(stage.parent,q.parent)
 assert.equal(stage.blob,q.fileSha)
 assert.equal(stage.repo,repo)
 assert.equal(stage.file,q.f)
 assert.equal(stage.manifest,digest(stage.m))
 const area=path.join(base,id)
 const d=runDirs(area)
 const env={...privateEnv(d,hook,path.resolve('../../join/node_modules')),GIT_OPTIONAL_LOCKS:'0'}
 assert.equal(git(ws,env,['rev-parse','HEAD']),q.parent)
 const file_path=fileIn(ws,q.f)
 assert.equal(digest(file_path),q.fileSha)
 const text=fs.readFileSync(file_path,'utf8')
 assert.equal(text.split('\n').slice(start-1,end).join('\n'),content,id)
 assert.deepEqual(Object.keys(stage.inventory).sort(),Object.keys(q.inventories.mex).sort())
 const dir=path.join(d.home,'.mex'),source=path.join(parent,'home/.mex')
 for(const [rel,hash] of Object.entries(stage.files)){
   const a=path.resolve(source,rel),b=path.resolve(dir,rel)
   assert(a.startsWith(source+path.sep)&&b.startsWith(dir+path.sep))
   assert(!fs.lstatSync(a).isSymbolicLink())
   assert.equal(digest(a),hash)
   fs.mkdirSync(path.dirname(b),{recursive:true})
   fs.copyFileSync(a,b,fs.constants.COPYFILE_EXCL)
   assert.equal(digest(b),hash)
 }
 fs.writeFileSync(path.join(dir,'location'),dir.toLowerCase(),{flag:'wx'})
 let dates=[]
 if(clock==='snapshot'){
   // Preserve the archived observation ages relative to three days after learning.
   // No URL is fetched or revalidated and no verdict, identity, state or lease changes.
   const snapshot=Date.parse(load(stage.m).clock)+3*86400000
   const db=new DatabaseSync(path.join(dir,'record.db'))
   const off=Date.now()-snapshot
   try{
    db.exec('BEGIN IMMEDIATE')
    const update=db.prepare("update settings set value=? where scope=? and key=?")
    for (const row of db.prepare("select key,value from settings where scope=? and key like 'learning.deep.url.%'").all(stage.project)){
     const v=JSON.parse(row.value),at=Date.parse(v.at)
     if(!Number.isFinite(at)||at>snapshot)continue
     v.at=new Date(at+off).toISOString()
     update.run(JSON.stringify(v),stage.project,row.key)
     dates.push([row.key,v.state,at,v.at])
    }
    db.exec('COMMIT')
   }finally{db.close()}
   assert(dates.length)
 }else assert(clock==='expired')
 save(path.join(area,'dates.json'),{clock,dates})
 const call=(args,input)=>spawnSync(hook,args,{input,encoding:'utf8',cwd:ws,env,windowsHide:true,timeout:60000,maxBuffer:8<<20})
 const prep=call(['--check-stage',stage.project,ws.toLowerCase()])
 save(path.join(area,'stage.json'),{bin:pin,script:digest('exposure.mjs'),case:digest(file),source:digest(path.join(parent,'ready.json')),rc:prep.status,err:prep.stderr})
 if(prep.status!==0){console.log(id,'stage failed',prep.stderr.slice(0,120));continue}
 const traces=[]
 const readEvents=[]
 for(const host of ['claude-code','codex'])for(const role of ['negative','prompt']){
   const claude=host==='claude-code',sid='native-'+sha(id+host+role).slice(0,20)
   const transcript_path=path.join(d.tmp,sid+'.jsonl')
   fs.writeFileSync(transcript_path,'',{flag:'wx'})
   const calls=[]
   function event(ev,extra){
      const payload={session_id:sid,cwd:ws,hook_event_name:ev,transcript_path,permission_mode:'default',...(!claude&&ev!=='SessionStart'?{turn_id:sha(sid).slice(0,32)}:{}),...extra}
      const t=performance.now(),r=call([host,ev],JSON.stringify(payload)),ms=performance.now()-t
      const o=decode(r.stdout||'',ev)
      calls.push({ev,ms,rc:r.status,raw:r.stdout,err:r.stderr,...o})
      assert(r.status===0&&!r.error&&!o.malformed&&!o.blocked&&!o.denied,JSON.stringify([id,host,ev,r.status,r.stderr,r.stdout.slice(0,80)]))
      return JSON.parse(r.stdout).hookSpecificOutput?.updatedInput
   }
   event('SessionStart',{source:'startup',model:claude?'claude-sonnet-5-5':'gpt-6.2-sol'})
   event('UserPromptSubmit',{prompt:q[role]})
   const limit=end-start+1
   const read=claude?{tool_name:'Read',tool_input:{file_path,offset:start,limit},tool_use_id:'toolu_r1'}:{tool_name:'exec_command',tool_input:{command:"Get-Content -LiteralPath '"+q.f+"' | Select-Object -Skip "+(start-1)+" -First "+limit},tool_use_id:'call_r1'}
   const updated=event('PreToolUse',read)
   if(updated)assert.deepEqual(updated,read.tool_input)
   if(claude){
     event('PostToolUse',{...read,tool_response:{type:'text',file:{filePath:file_path,content}}})
     event('PostToolBatch',{tool_calls:[{...read,tool_response:content}]})
   }else event('PostToolUse',{...read,tool_response:'Exit code: 0\nWall time: 0.1 seconds\nOutput:\n'+content})
   traces.push({host,role,sid,calls})
 }
 save(path.join(area,'native.json'),traces)
 const check=path.join(dir,'hook-errors.json')
 const errors=fs.existsSync(check)?load(check):null
 const log=new DatabaseSync(path.join(dir,'hooks.db'),{readOnly:true})
 try{
  save(path.join(area,'verdicts.json'),log.prepare("select * from verdicts where entry_id glob 'mx_deep*'").all())
  for(const {sid,host,role,calls} of traces){
    const receipts=log.prepare("select entry_id id,action,form,moment from deliveries where session_id=? and entry_id glob 'mx_deep*' order by rowid").all(sid)
    const byEvent=calls.flatMap(c=>c.text.split('\n').filter(l=>l.includes('mx_deep')).map(line=>({ev:c.ev,line})))
    const body=byEvent.map(t=>t.line)
    const ids=body.flatMap(l=>l.match(/mx_deep[0-9a-f]+/g)||[])
    const unrecorded=ids.filter(k=>!stage.inventory[k]||!receipts.some(e=>e.id===k&&e.action==='given'))
    const hit=body.some(l=>l.includes(target)&&l.includes(q.inventories.mex[target]?.claim))
    results.push({id,sid,host,role,receipts,body,byEvent,ids,hit,unrecorded,trace:digest(path.join(area,'native.json'))})
  }
 }finally{log.close()}
 const rows=results.filter(z=>z.id===id)
 console.log(tag,id,rows.map(t=>t.ids.map(k=>k===target?(t.hit?'Y':'?'):k.slice(7,13)).join('+')||'-').join(' '),errors?'hook error':'')
 save(path.join(area,'errors.json'),errors)
 assert.equal(digest(file_path),q.fileSha)
}
assert.equal(digest(hook),pin)
save(path.join(base,'results.json'),results)
