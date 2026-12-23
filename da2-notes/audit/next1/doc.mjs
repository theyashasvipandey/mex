import fs from 'node:fs'
import path from 'node:path'
import {spawnSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {decode,privateEnv} from '../practice-lib.mjs'
import {runDirs,DEFAULT_HOOK} from '../../nr/lib/state.mjs'
const root=import.meta.dirname
const [file,label,expected]=process.argv.slice(2)
const exe=path.resolve(root,file),store=path.join(root,label+'.json')
assert.ok(!fs.existsSync(store))
const base=path.join(root,'a1sql'),d=runDirs(base),ws=path.join(base,'repo')
const env=privateEnv(d,exe,path.resolve(DEFAULT_HOOK,'../../..'))
const sha=f=>createHash('sha256').update(fs.readFileSync(f)).digest('hex')
const rels=['docs/source/configuration/templating/dbt.rst','docsv/configuration/templating/dbt.md','docs/source/configuration/templating/jinja.rst','docs/source/configuration/layout.rst','src/sqlfluff/dialects/dialect_mysql.py','docs/source/gettingstarted.rst','docs/source/configuration/index.rst'].filter(p=>fs.existsSync(path.join(ws,p)))
const tests=[]
for(const agent of ['claude-code','codex'])for(const rel of rels){
 const event=agent==='codex'?'PostToolUse':'PostToolBatch'
 const text=fs.readFileSync(path.join(ws,rel),'utf8').slice(0,1600)
 for(const turn of [1,2]){
 const session_id=label+'-'+agent+'-'+rels.indexOf(rel)
 const payload={cwd:ws,session_id,hook_event_name:event,...(agent==='codex'?{tool_name:'exec_command',tool_input:{command:'cat '+rel},tool_response:'Exit code: 0\nOutput:\n'+text,tool_use_id:session_id+turn}:{tool_calls:[{tool_name:'Read',tool_input:{file_path:path.join(ws,rel)},tool_response:text,tool_use_id:session_id+turn}]})}
 const r=spawnSync(exe,[agent,event,'--delivery-trace'],{env,cwd:ws,input:JSON.stringify(payload),encoding:'utf8',windowsHide:true,timeout:6000})
 assert.equal(r.status,0)
 const msg=decode(r.stdout,event)
 assert.ok(!msg.malformed&&!msg.denied)
 const id='mx_deep68e8dd384321ebb881a5ded84880e247'
 const hit=msg.text.includes(id)
 const want=turn===1&&rels.indexOf(rel)<4
 tests.push({agent,rel,turn,hit,want,stdout:r.stdout,trace:r.stderr,source:sha(path.join(ws,rel))})
 if(hit||hit!==want)console.log(agent,rel,turn,hit,msg.text.split('\n').find(l=>l.includes(id))?.slice(0,180))
 }}
fs.writeFileSync(store,JSON.stringify({exe:sha(exe),tests},null,2),{flag:'wx'})
console.log(tests.length,tests.filter(t=>t.hit).length,tests.filter(t=>t.want!==t.hit).length)
if(expected==='green')assert.ok(tests.every(t=>t.want===t.hit))
