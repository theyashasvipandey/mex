import path from 'node:path'
import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
import {DatabaseSync} from 'node:sqlite'
import assert from 'node:assert/strict'
const [rev,kit,mode,client]=process.argv.slice(2)
const out=path.dirname(process.env.MEX_HOME),dist=path.join(import.meta.dirname,rev,'dist')
assert.equal(path.resolve(out),path.resolve(import.meta.dirname,(rev==='beta'&&kit==='hono'?'rerun-':'')+[rev,kit,client].join('-')))
assert.equal(process.cwd().toLowerCase(),path.join(import.meta.dirname,kit).toLowerCase())
const modules={}
for(const f of fs.readdirSync(dist).filter(a=>a.endsWith('.js'))){
 const t=fs.readFileSync(path.join(dist,f),'utf8'),keys=[...t.matchAll(/export\s*\{([^}]*)\}/g)].flatMap(m=>m[1].split(',').map(x=>x.trim().split(/\s+/).at(-1)))
 for(let key of ['offerLearning','setAnalysisAgent','runJobsHere','runJobsAction','knowledgeProject'])if(keys.includes(key)&&(!modules[key]||t.includes('function '+key+'(')))modules[key]=f
}
const fn=async name=>(await import(pathToFileURL(path.join(dist,modules[name])).href))[name]
const project=(await fn('knowledgeProject'))({projectPath:process.cwd()})
assert.equal(path.resolve(project.root).toLowerCase(),process.cwd().toLowerCase())
const opts={root:project.root,projectId:project.projectId,write:console.log,explicit:true,weekly:false,modelSetup:'mixed'}
console.log('agent', (await fn('setAnalysisAgent'))(client,project.root))
if(mode==='preview'){
 await (await fn('offerLearning'))({...opts,interactive:false,dryRun:true})
}else if(mode==='measure'||mode==='continue'||mode==='live'||mode.startsWith('reset')){
 const dbfile=path.join(process.env.MEX_HOME,'.mex','record.db')
 const job=()=>{
   const db=new DatabaseSync(dbfile,{readOnly:true})
   try{return db.prepare("select * from jobs where kind='learn-deeper' order by rowid desc limit 1").get()}finally{db.close()}
 }
 const quote=fs.readFileSync(path.join(out,'preview.log'),'utf8').match(/Estimate ([\d,]+) tokens · ceiling ([\d,]+) tokens\./)
 assert.ok(quote,'Missing preview')
 const [est,limit]=quote.slice(1).map(s=>+s.replaceAll(',',''))
 assert.ok(est>0&&limit>0)
 assert.ok(!process.env.ANTHROPIC_API_KEY&&!process.env.OPENAI_API_KEY&&!process.env.ANTHROPIC_AUTH_TOKEN)
 const wall=performance.now()
 const record=(label,msg)=>console.log('BENCH',label,Math.round((performance.now()-wall)/1000),JSON.stringify(msg))
 if(mode==='measure'){
   assert.ok(!job(),'no duplicate runs')
   const confirm=async(lines,details)=>{
     console.log(lines.join('\n'),details.join('\n'))
     if(lines.some(l=>l.includes('private repo'))||!details.some(l=>l.includes('Claude Code')&&l.includes('Claude plan')))return false
     record('subscription',[rev,kit,est,limit])
     return client==='claude-code'
   }
   await (await fn('offerLearning'))({...opts,agent:client,interactive:true,confirm})
 }
 let row=job()
 assert.ok(row,'no learn job')
 const plan=JSON.parse(row.params)
 record('queue',[row.id,row.state,row.tokens_estimate,plan.ceiling,plan.agent,plan.setup,plan.visibility,plan.head])
 assert.ok(plan.ceiling<=limit&&plan.visibility==='public'&&plan.agent==='claude-code'&&plan.setup==='mixed')
 if(mode.startsWith('reset')&&row.state==='waiting'){
   const check=JSON.parse(row.checkpoint)
   assert.equal(row.reason,'The selected agent reached its usage limit.')
   assert.equal(check.usageLimit.agent,'claude')
   assert.ok(Date.now()>=check.usageLimit.resetsAt&&!process.env.MEX_FAKE_NOW)
   const db=new DatabaseSync(dbfile,{readOnly:true})
   assert.equal(db.prepare('select count(*) n from jobs').get().n,1)
   db.close()
   await (await fn('runJobsAction'))('resume','1')
 }
 if(mode==='live'&&row.state==='waiting'){
   assert.equal(row.reason,'Background agent commands are off.')
   assert.equal(row.tokens_used,0)
   const db=new DatabaseSync(dbfile,{readOnly:true})
   assert.equal(db.prepare('select count(*) n from jobs').get().n,1)
   db.close()
   await (await fn('runJobsAction'))('resume','1')
 }
 const status=()=>{
   const j=job();record('state',[j.state,j.tokens_used,j.reason,j.progress?.slice(0,210)])
 }
 const timer=setInterval(status,45000);timer.unref()
 try{
   const run=await fn('runJobsHere')
   for(let rounds=0;rounds<4;rounds++){
      if(!['queued','running'].includes(job()?.state))break
      await run({minutes:30})
      status()
   }
 }finally{clearInterval(timer)}
 status()
}else throw Error('mode')
