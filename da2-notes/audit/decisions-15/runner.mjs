import fs from 'node:fs'
import {spawnSync} from 'node:child_process'
import {createHash,randomInt,randomBytes} from 'node:crypto'
import path from 'node:path'
import assert from 'node:assert/strict'
process.chdir(import.meta.dirname)
export const read=f=>fs.readFileSync(f,'utf8'), load=f=>JSON.parse(read(f)),write=(f,s)=>fs.writeFileSync(f,typeof s==='string'?s:JSON.stringify(s,null,2),{flag:'wx'}),sha=s=>createHash('sha256').update(s).digest('hex'),hash=f=>sha(fs.readFileSync(f))
export const root='C:/mex-test-tmp/da2/', k=root+'k5/kit/key/', repos=fs.readdirSync(k+'cache/pred').sort()
export const shuffle=a=>{for(let i=a.length-1;i>0;i--){let j=randomInt(i+1);[a[i],a[j]]=[a[j],a[i]]}return a},key=()=>randomBytes(8).toString('hex')
export function freeze(name,plan,files){
 const fn=name+'.json'
 write(fn,{created:new Date().toISOString(),files:Object.fromEntries(files.map(x=>[x,hash(x)])),plan})
 write(name+'.sha',hash(fn));console.log(name,plan.length,hash(fn))
}
export function verify(name){
 const fn=name+'.json';assert.equal(hash(fn),read(name+'.sha'))
 const {files,plan}=load(fn);for(const [f,h] of Object.entries(files))assert.equal(hash(f),h,f)
 return plan
}
export function answer(r){let s=r.response.trim().replace(/^(\x60\x60\x60(?:json)?\s*)|(\x60\x60\x60)$/gi,'').trim();try{return JSON.parse(s)}catch{return null}}
export const get=p=>load('runs/'+p.id+'/receipt.json')
export function run(p){
 const {id,family,system,input}=p
 const dir=path.resolve('runs',id),file=path.join(dir,'receipt.json')
 if(fs.existsSync(file)){let r=load(file);assert.equal(r.plan,sha(JSON.stringify(p)));return r}
 fs.mkdirSync(dir,{recursive:true});let cwd=path.join(dir,'empty');fs.mkdirSync(cwd,{recursive:true})
 const sys=path.join(dir,'sys.txt');if(!fs.existsSync(sys))write(sys,system);else assert.ok(read(sys).trim()===system.trim())
 const env={...process.env,MEX_OFF:'1',MEX_SETUP_BACKGROUND_AGENTS:'0',GIT_TERMINAL_PROMPT:'0',GIT_NO_LAZY_FETCH:'1'}
 for(const k of Object.keys(env))if(/^(ANTHROPIC_|OPENAI_|CLAUDE_CODE_USE_|CLAUDECODE$|GITHUB_TOKEN$|GH_TOKEN$)/iu.test(k))delete env[k]
 const claude=family==='claude',model=claude?'claude-sonnet-5-5':'gpt-6.2-sol'
 const bin=claude?path.join(env.USERPROFILE,'.local/bin/claude.exe'):path.join(env.APPDATA,'npm/node_modules/@openai/codex/node_modules/@openai/codex-win32-x64/vendor/x86_64-pc-windows-msvc/bin/codex.exe')
 const args=claude?['-p','--output-format','json','--tools','','--setting-sources','','--strict-mcp-config','--no-session-persistence','--disable-slash-commands','--no-chrome','--model',model,'--effort','high','--system-prompt',system]:
 ['exec','--json','--ephemeral','--sandbox','read-only','--model',model,'--ignore-user-config','--ignore-rules','--skip-git-repo-check',
 ...['hooks','shell_tool','unified_exec','apps','plugins','multi_agent','multi_agent_v2','memories'].flatMap(f=>['--disable',f]),
 ...['project_doc_max_bytes=0','model_reasoning_effort="high"','approval_policy="never"','web_search="disabled"','skills.include_instructions=false','model_instructions_file='+JSON.stringify(sys),'include_environment_context=false','include_collaboration_mode_instructions=false'].flatMap(c=>['-c',c]),'-']
 assert.ok(!/(ghp_[a-z0-9]{28}|github_pat_[a-z0-9_]{28}|sk-(?:ant-|proj-)[\w-]{24}|BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY)/i.test(input+system))
 const start=Date.now(),out=spawnSync(bin,args,{input,encoding:'utf8',env,cwd,windowsHide:true,timeout:960000,maxBuffer:24<<20})
 let response='',reported='',usage,used,activity=[],denials=0
 for(const line of (out.stdout||'').split(/\r?\n/)){
  let row;try{row=JSON.parse(line)}catch{continue}
  if(claude){if(row.is_error)reported=String(row.result);else response=row.result||'';usage=row.usage;used=Object.keys(row.modelUsage??{});denials=row.permission_denials?.length??0}
  else if(row.type==='item.completed'){if(row.item.type==='agent_message')response=row.item.text;else if(row.item.type!=='reasoning')activity.push(row.item.type)}
  else if(row.type==='turn.completed')usage=row.usage
  else if(row.type==='turn.failed'||row.type==='error')reported=row.error?.message??row.message??'failed'
 }
 let r={id,plan:sha(JSON.stringify(p)),model,family,used,usage,activity,denials,exit:out.status,ms:Date.now()-start,started:new Date(start).toISOString(),response,reported:reported.slice(0,250)}
 if(!response||out.status!==0){r.diag=(out.stderr||'').slice(-420);r.error=out.error?.code;write(path.join(dir,'error-'+Date.now()+'.json'),r);console.log(id,r.reported,r.diag);throw Error('incomplete')}
 write(file,r);console.log(id,model,r.ms,response.length,activity.length,denials,answer(r)!=null)
 return r
}
if(process.argv[2]==='run'){
 let [name,shard='0',n='1',family='']=process.argv.slice(3)
 let list=verify(name).filter(x=>!family||x.family===family)
 for(let i=+shard;i<list.length;i+=+n){ console.log('start',i,list[i].id,new Date().toISOString());run(list[i]) }
}
