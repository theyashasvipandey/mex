import fs from 'node:fs'
import path from 'node:path'
import {spawnSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {decode,privateEnv} from '../practice-lib.mjs'
import {runDirs,DEFAULT_HOOK} from '../../nr/lib/state.mjs'
const root=import.meta.dirname
const exe=path.resolve(root,'final.exe'),store=path.join(root,'mixed.json')
assert.ok(!fs.existsSync(store))
const base=path.join(root,'a1sql'),d=runDirs(base),ws=path.join(base,'repo')
const env=privateEnv(d,exe,path.resolve(DEFAULT_HOOK,'../../..'))
const data=JSON.parse(fs.readFileSync(path.join(root,'docs-run/sql/docdefault.json')))
const [p,q]=[data.first,data.partner],id='mx_deep68e8dd384321ebb881a5ded84880e247'
const read=f=>({tool_name:'Read',tool_input:{file_path:path.join(ws,f)},tool_response:data.files[f].slice(0,1300)})
const edit=f=>({tool_name:'Edit',tool_input:{file_path:path.join(ws,f),old_string:'title',new_string:'headline'},tool_response:'success'})
const results=[]
for(const [name,batch,want] of [
 ['single',[read(p)],true],['together',[read(p),read(q)],false],['reverse',[read(q),read(p)],false],
 ['same',[read(p),read(p)],true],['mixed',[read(p),edit(p)],false],['mixed2',[edit(q),read(p)],false],
 ['empty',[{...read(p),tool_response:'  '}],false],['empty-other',[read(p),{...read(q),tool_response:'  '}],true]
]){
 const event='PostToolBatch',session_id='last-doc-batch-'+name
 const payload={cwd:ws,session_id,hook_event_name:event,tool_calls:batch.map((e,i)=>({...e,tool_use_id:'test-'+i}))}
 const r=spawnSync(exe,['claude-code',event,'--delivery-trace'],{env,cwd:ws,input:JSON.stringify(payload),encoding:'utf8',windowsHide:true,timeout:8000})
 assert.equal(r.status,0)
 const msg=decode(r.stdout,event)
 assert.ok(!msg.malformed&&!msg.denied)
 const actual=msg.text.split(id).length-1
 results.push({name,payload,actual,want:+want,response:r.stdout,trace:r.stderr})
 console.log(name,actual,+want)
}
for(const f of [p,q])assert.equal(fs.readFileSync(path.join(ws,f),'utf8'),data.files[f])
fs.writeFileSync(store,JSON.stringify({sha:createHash('sha256').update(fs.readFileSync(exe)).digest('hex'),results},null,2),{flag:'wx'})
assert.ok(results.every(r=>r.actual===r.want))
