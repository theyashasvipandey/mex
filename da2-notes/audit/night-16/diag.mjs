import fs from 'node:fs'
import path from 'node:path'
import {spawn} from 'node:child_process'
import {DatabaseSync} from 'node:sqlite'
import assert from 'node:assert/strict'
import {privateEnv,decode} from '../practice-lib.mjs'
import {digest,load,save,sha} from '../outcome-16/grade.mjs'
process.chdir(import.meta.dirname)
const [tag,bin,pin,reps='2']=process.argv.slice(2)
assert.match(tag,/^[a-z0-9-]+$/)
const hook=path.resolve(bin),all=[]
assert.equal(digest(hook),pin)
const root=path.resolve(tag)
fs.mkdirSync(root)
for(const id of ['hono-route-5738','novu-08993']){
 const area=path.join(root,id),parent=path.resolve('../outcome-16/verified',id)
 const dir=path.join(area,'home/.mex')
 const source=path.join(parent,'home/.mex')
 const d=Object.fromEntries(['home','user','tmp','local','claude','codex','copilot'].map(k=>[k,path.join(area,k)]))
 for(const t of Object.values(d))fs.mkdirSync(t,{recursive:true})
 const env={...privateEnv(d,hook,path.resolve('../../join/node_modules')),GIT_OPTIONAL_LOCKS:'0'}
 const info=load(path.join(parent,'verify.json'))
 const copy=name=>{
  const a=path.join(source,name),b=path.join(dir,name)
  assert(!fs.lstatSync(a).isSymbolicLink())
  fs.cpSync(a,b,{recursive:true,errorOnExist:true,force:false,filter:p=>!fs.lstatSync(p).isSymbolicLink()})
 }
 for(const f of ['projects','record.db','index-checkouts','hook-checkouts'])copy(f)
 assert.equal(digest(path.join(dir,'record.db')),info.dbHash)
 fs.writeFileSync(path.join(dir,'location'),dir.toLowerCase(),{flag:'wx'})
 const events=load(path.join(parent,'native.json')).filter(t=>t.role==='prompt')
 const target=load('../outcome-16/cases.json').find(q=>q.id===id).target
 for(let k=0;k<+reps;k++)for(const {host,calls} of events)for(const delay of (k%2?[380,85,0]:[0,85,380])){
  const sid='diag-'+sha(id+host+'-'+k+'-'+delay).slice(0,20)
  const transcript=path.join(area,'tmp',sid+'.jsonl')
  fs.writeFileSync(transcript,'',{flag:'wx'})
  async function run({ev,payload},role,lockms=0){
   const input={...payload,session_id:sid,transcript_path:transcript}
   if(role==='repeat') {
     if(input.tool_calls)input.tool_calls=input.tool_calls.map(t=>({...t,tool_use_id:'toolu_r2'}))
     else input.tool_use_id='call_r2'
   }
   let stdout='',stderr='',lock=null,held,from
   const start=performance.now()
   const p=spawn(hook,[host,ev,'--delivery-trace'],{cwd:payload.cwd,env,windowsHide:true,timeout:30000})
   p.stdin.end(JSON.stringify(input))
   p.stdout.on('data',d=>{stdout+=d})
   p.stderr.on('data',d=>{
    stderr+=d
    if(lockms&&!lock&&stderr.includes('delivery phase hook-')){
     lock=new DatabaseSync(path.join(dir,'hooks.db'))
     lock.exec('PRAGMA busy_timeout=100; BEGIN IMMEDIATE')
     from=performance.now()
     setTimeout(()=>{lock.exec('ROLLBACK');held=performance.now()-from;lock.close()},lockms)
    }
   })
   const status=await new Promise((ok,fail)=>{p.on('error',fail);p.on('close',ok)})
   const wall=performance.now()-start
   if(lockms)assert(lock)
   while(lock&&!held)await new Promise(r=>setTimeout(r,10))
   const out=decode(stdout,ev)
   assert(status===0&&!out.malformed&&!out.blocked&&!out.denied,JSON.stringify([status,ev,stderr,stdout.slice(0,130)]))
   const trace=[...stderr.matchAll(/delivery phase (\S+) (\d+)/g)].map(m=>[m[1],+m[2]/1e6])
   const errors=stderr.split(/\r?\n/).filter(l=>l&&!l.startsWith('delivery phase '))
   const row={id,k,host,delay,sid,ev,role,wall,held,trace,errors,hit:out.text.includes(target),additional:out.text.match(/mx_deep[0-9a-f]+/g)||[]}
   if(role!=='prior'){
     const db=new DatabaseSync(path.join(dir,'hooks.db'),{readOnly:true})
     row.receipts=db.prepare("select count(*) n from deliveries where session_id=? and entry_id=? and action='given'").get(sid,target).n
     db.close()
   }
   all.push(row)
   fs.appendFileSync(path.join(root,'trace.jsonl'),JSON.stringify(row)+'\n')
   return row
  }
  for(const c of calls.slice(0,-1))await run(c,'prior')
  const a=await run(calls.at(-1),'first',delay),b=await run(calls.at(-1),'repeat')
  console.log(id,k,host,delay,a.held?.toFixed(1),a.hit,b.hit,b.receipts,a.errors.join(' '))
 }
}
assert.equal(digest(hook),pin)
save(path.join(root,'summary.json'),{bin,pin,reps,script:digest('diag.mjs'),all})