import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {DatabaseSync} from 'node:sqlite'
import {spawnSync} from 'node:child_process'
import {privateEnv,decode,fileIn} from '../practice-lib.mjs'
import {dir,sha,digest,load,save} from './grade.mjs'
process.chdir(dir)
const [source,tag,arm,bin,pin,subset]=process.argv.slice(2)
assert.match(tag,/^[a-z0-9-]+$/);assert(['beta','mex'].includes(arm))
const hook=path.resolve(bin)
assert.equal(digest(hook),pin)
const proof=load(source+'-proof.json')
assert.equal(proof.cases,digest(source+'.json'))
assert.equal(proof.grading,digest('grade.mjs'))
const out=path.join(dir,tag)
fs.mkdirSync(out)
const results=[]
const fileRoots=path.resolve('../serve-15/reads/inputs')
const stage={pin,arm,tag,source,subset,lock:proof.cases,script:digest('native.mjs')}
save(path.join(out,'stage.json'),stage)
for(const q of load(source+'.json')){
 if(subset&&!q.id.startsWith(subset))continue
 const {id,repo,f,start,end,raw:content,target}=q
 const root=path.join(fileRoots,repo),ws=path.join(root,'tree')
 const project=load(path.join(root,'snapshot.json')).projectId
 const inv=q.inventories[arm],area=path.join(out,id)
 const base=path.join(root,'home/.mex'),from=arm==='mex'?base:path.resolve('../impact-15/beta/run2',repo+'-0-claude-code/home/.mex')
 const dest=path.join(area,'home/.mex')
 const frozen=load(path.join(root,'ready.json'))
 const d=Object.fromEntries(['home','user','tmp','local','claude','codex','copilot'].map(k=>[k,path.join(area,k)]))
 for(const t of Object.values(d))fs.mkdirSync(t,{recursive:true})
 const env={...privateEnv(d,hook,path.resolve('../../join/node_modules')),GIT_OPTIONAL_LOCKS:'0'}
 const copy=(src,name,hash)=>{
   const a=path.resolve(src,name),b=path.resolve(dest,name)
   assert(a.startsWith(src+path.sep)&&b.startsWith(dest+path.sep))
   assert(!fs.lstatSync(a).isSymbolicLink())
   assert.equal(digest(a),hash)
   fs.mkdirSync(path.dirname(b),{recursive:true})
   fs.copyFileSync(a,b,fs.constants.COPYFILE_EXCL)
   assert.equal(digest(b),hash)
 }
 for(const [name,hash] of Object.entries(frozen.files))if(name.startsWith('index-checkouts')||name.startsWith('hook-checkouts')||name.includes(path.sep+'index'+path.sep))copy(base,name,hash)
 for(const [key,v] of Object.entries(inv))copy(from,path.join('projects',project,'notes',key+'.md'),v.hash.slice(7))
 const dbPath=path.join(from,'record.db')
 assert(!fs.existsSync(dbPath+'-wal')||!fs.statSync(dbPath+'-wal').size)
 const dbHash=arm==='mex'?frozen.files['record.db']:digest(dbPath)
 copy(from,'record.db',dbHash)
 fs.writeFileSync(path.join(dest,'location'),dest.toLowerCase(),{flag:'wx'})
 function verify(){
   const db=new DatabaseSync(path.join(dest,'record.db'),{readOnly:true})
   try{
    const settings=db.prepare('SELECT value FROM settings WHERE scope=? AND key=?')
    assert.equal(db.prepare('select path from checkouts where project_id=?').get(project).path,ws.toLowerCase())
    assert.equal(fs.readdirSync(path.join(dest,'projects',project,'notes')).length,Object.keys(inv).length)
    for(const [key,v] of Object.entries(inv)){
      const file=path.join(dest,'projects',project,'notes',key+'.md')
      assert.equal('sha256:'+digest(file),v.hash)
      const data=p=>JSON.parse(settings.get(project,p+key).value)
      assert.equal(data('learning.deep.note.').hash,v.hash)
      assert.equal(data('knowledge.gate.').hash,v.hash)
      assert(data('knowledge.verified.').at)
    }
   }finally{db.close()}
 }
 verify()
 const call=(args,input)=>spawnSync(hook,args,{input,cwd:ws,env,encoding:'utf8',timeout:30000,windowsHide:true,maxBuffer:8<<20})
 const ready=call(['--check-stage',project,ws])
 assert.equal(ready.status,0,ready.stderr)
 const logFile=path.join(dest,'hook-errors.json')
 const all=[]
 for(const host of ['claude-code','codex'])for(const role of ['negative','prompt']){
   const claude=host==='claude-code',prompt=q[role],sid='test-'+sha(id+' '+host+' '+role).slice(0,22),transcript=path.join(area,'tmp',sid+'.jsonl')
   fs.writeFileSync(transcript,'',{flag:'wx'})
   const file_path=fileIn(ws,f),limit=end-start+1,calls=[]
   const event=(ev,extra)=>{
     const payload={session_id:sid,cwd:ws,hook_event_name:ev,transcript_path:transcript,permission_mode:'default',...(!claude&&ev!=='SessionStart'?{turn_id:sha(sid).slice(0,32)}:{}),...extra}
     const r=call([host,ev],JSON.stringify(payload)),out=decode(r.stdout||'',ev)
     calls.push({ev,payload,raw:r.stdout,rc:r.status,stderr:r.stderr,...out})
     assert(r.status===0&&!r.error&&!r.stderr&&!out.malformed&&!out.blocked&&!out.denied,JSON.stringify([id,ev,r.status,r.stderr,r.stdout.slice(0,190)]))
     return JSON.parse(r.stdout).hookSpecificOutput?.updatedInput
   }
   event('SessionStart',{source:'startup',model:claude?'claude-sonnet-5-5':'gpt-6.2-sol'})
   event('UserPromptSubmit',{prompt})
   const read=claude?{tool_name:'Read',tool_input:{file_path,offset:start,limit},tool_use_id:'toolu_r1'}:{tool_name:'exec_command',tool_input:{command:"Get-Content -Path '"+f+"' | Select-Object -Skip "+(start-1)+" -First "+limit},tool_use_id:'call_r1'}
   const updated=event('PreToolUse',read)
   if(updated)assert.deepEqual(updated,read.tool_input)
   if(claude){
     event('PostToolUse',{...read,tool_response:{type:'text',file:{filePath:file_path,content}}})
     event('PostToolBatch',{tool_calls:[{...read,tool_response:content}]})
   }else event('PostToolUse',{...read,tool_response:'Exit code: 0\nWall time: 0.1 seconds\nOutput:\n'+content})
   all.push({id,sid,host,role,calls})
 }
 save(path.join(area,'native.json'),all)
 verify()
 assert.equal(digest(dbPath),dbHash)
 const log=new DatabaseSync(path.join(dest,'hooks.db'),{readOnly:true})
 try{
   for(const t of all){
    const {sid,host,role,calls}=t
    const entries=log.prepare("select entry_id id,action,form,moment from deliveries where session_id=? and entry_id glob 'mx_deep*' order by rowid").all(sid)
    const body=calls.filter(c=>c.ev.startsWith('PostTool')).flatMap(c=>c.text.split('\n').filter(l=>l.includes('mx_deep')))
    const ids=body.map(l=>l.match(/mx_deep[0-9a-f]+/)[0])
    for(const key of ids)assert(inv[key]&&entries.some(e=>e.id===key&&e.action==='given'),key)
    const hit=body.some(l=>l.includes(target)&&l.includes(inv[target]?.claim))
    results.push({id,sid,host,role,entries,body,ids,hit,trace:digest(path.join(area,'native.json'))})
   }
 }finally{log.close()}
 const diagnostics=fs.existsSync(logFile)?load(logFile):null
 const rows=results.filter(z=>z.id===id)
 console.log(tag,id,Object.keys(inv).length,rows.map(t=>t.ids.map(k=>k===target?(t.hit?'Y':'?'):k.slice(7,13)).join('+')||'-').join(' '),diagnostics?'startup or hook error':'')
 save(path.join(area,'verify.json'),{id,dbHash,diagnostics,inv:Object.keys(inv)})
}
assert.equal(digest(hook),pin)
save(path.join(out,'results.json'),results)
