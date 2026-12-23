import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
const dir=import.meta.dirname
const src=fs.readFileSync(path.join(dir,'../one-third.mjs'),'utf8').replaceAll('\r\n','\n')
const part=(a,b)=>{const start=src.indexOf(a),end=src.indexOf(b,start+1);assert.ok(start>=0&&end>start);return src.slice(start,end)}
const imports=part('import fs','const root =').replaceAll('from "../nr/','from "../../nr/').replaceAll('from "./','from "../')
const driver=fs.readFileSync(path.join(dir,'../practice-driver.mjs'),'utf8').replaceAll('\r\n','\n')
const calls=driver.slice(driver.indexOf('  const transcript ='),driver.indexOf('  const loadedAtStart'))
assert.ok(calls.includes('const call ='))
const controls=part('  const seed = copySeed','  for (const f of files)').replace('sessionDate(row)','at')
const funcs=part('function copySeed','async function runArm')
const script=imports+`
import assert from 'node:assert/strict'
import {decode} from '../practice-lib.mjs'
import {spawnSync} from 'node:child_process'
const root=path.resolve(import.meta.dirname,'../..')
const product=path.join(root,'join')
const hook=path.resolve(import.meta.dirname,'../decision2/ordered.exe')
const read=f=>JSON.parse(fs.readFileSync(f,"utf8"))
const sha=f=>createHash("sha256").update(fs.readFileSync(f)).digest("hex")
const sets={otel:['dev','otel-python-contrib','genai','http'],pap:['dev','paparazzi','papcase','papcontrol'],sql:['v5','sqlfluff','sqlcase','sqlcontrol']}
const [code,label]=process.argv.slice(2)
assert.match(label,/^a[0-9]+$/)
const [set,kit,...names]=sets[code],S=SETS[set]
const base=path.join(root,set==='dev'?'dev':'k5','repos',kit)
const entriesFile=code==='otel'?path.resolve(import.meta.dirname,'../decision2/mix.json'):path.join(S.entries.cur,kit,'entries.json')
const recentExpires=read(path.join(S.entries.cur,kit,'run.json')).recentExpires??null
const at=(code==='sql'?'2026-06-11':'2026-05-23')+'T05:00:00.000Z'
const dir=path.join(import.meta.dirname,label+code)
fs.mkdirSync(dir)
const d=runDirs(dir),ws=path.join(dir,'repo')
const env=privateEnv(d,hook,path.resolve(DEFAULT_HOOK,'../../..'))
const task=n=>read(path.join(root,'audit/decision1',code,n+'.json'))
const pin=task(names[0]).pin,remote=git(base,env,['config','--get','remote.origin.url'])
assert.ok(/^https:\\/\\/github\\.com\\/[\\w.-]+\\/[\\w.-]+$/u.test(remote))
assert.equal(git(base,env,['rev-parse','HEAD']),pin)
git(dir,env,['clone','--shared','--no-checkout',base,ws])
git(ws,env,['config','core.autocrlf','false'])
git(ws,env,['remote','set-url','origin',remote])
git(ws,env,['checkout','--detach',pin])
for(const p of ['.claude/settings.json','.claude/settings.local.json','.codex/config.toml'])assert.ok(!fs.existsSync(fileIn(ws,p)))
`+funcs+controls+`
function trial(hook,fixture){
 const sid='early-'+fixture.id
 const transcriptDir=d.tmp
 const logCall=c=>fs.appendFileSync(path.join(dir,fixture.id+'-trace.jsonl'),JSON.stringify(c)+'\\n')
`+calls+`
 const f=fixture.first,src=fixture.files[f],lines=src.split('\\n')
 const [start,end]=fixture.firstRange??[1,lines.length]
 let text=''
 for(let n=start;n<=end;n++){if(text.length+lines[n-1].length>14500)break;text+=lines[n-1]+'\\n'}
 assert.ok(text.length>0&&fs.existsSync(fileIn(ws,f)))
 const input={file_path:fileIn(ws,f),offset:start,limit:text.split('\\n').length-1}
 const read={tool_name:'Read',tool_input:input,tool_use_id:'toolu_r1'}
 call("start","SessionStart",{source:"startup",model:"claude-sonnet-5-5"})
 call("prompt","UserPromptSubmit",{prompt:fixture.task})
 call("preRead "+f,"PreToolUse",read)
 call("postRead "+f,"PostToolUse",{...read,tool_response:{type:'text',file:{filePath:input.file_path,content:text}}})
 call("read "+f,"PostToolBatch",{tool_calls:[{...read,tool_response:text}]})
 for(const c of calls)assert.ok(c.rc===0&&!c.error&&!c.malformed&&!c.denied&&!c.blocked&&!c.stderr&&decode(c.raw,c.event).text===c.text)
 return {id:fixture.id,f,exactFile:fs.readFileSync(input.file_path,'utf8')===src,content:createHash('sha256').update(text).digest('hex'),calls}
}
const results=names.map(n=>trial(actual,task(n)))
const state={pin,at,cli:sha(path.join(product,'dist/cli.js')),entries:sha(entriesFile),hook:sha(actual),clock,refresh,results}
fs.writeFileSync(path.join(dir,'result.json'),JSON.stringify(state,null,2),{flag:'wx'})
for(const r of results)console.log(r.id,r.exactFile,r.calls.map(c=>c.text.length))
`
const dest=path.join(dir,'first.mjs')
if(fs.existsSync(dest))assert.equal(fs.readFileSync(dest,'utf8'),script);else fs.writeFileSync(dest,script,{flag:'wx'})
