import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { parseArgs } from "node:util";
import { DatabaseSync } from "node:sqlite";
import { SETS, sessionDate, prRows, scoredPrs } from "../../nr/lib/sets.mjs";
import { runDirs, installHome, setupCheckout, checkoutRow, refreshAtBase, setClock, DEFAULT_HOOK } from "../../nr/lib/state.mjs";
import { privateEnv, localFiles, summary, fileIn, git } from "../practice-lib.mjs";
import { session } from "../practice-driver.mjs";
import { evidence, gradedEntries, scoreEvent } from "../evidence.mjs";


import assert from 'node:assert/strict'
import {decode} from '../practice-lib.mjs'
import {spawnSync} from 'node:child_process'
const root=path.resolve(import.meta.dirname,'../..')
const product=path.join(root,'join')
const hook=path.resolve(import.meta.dirname,'upgrade.exe')
const read=f=>JSON.parse(fs.readFileSync(f,"utf8"))
const sha=f=>createHash("sha256").update(fs.readFileSync(f)).digest("hex")
const sets={otel:['dev','otel-python-contrib','genai']}
const [code,label]=process.argv.slice(2)
assert.match(label,/^a[0-9]+$/)
const [set,kit,...names]=sets[code],S=SETS[set]
const base=path.join(root,set==='dev'?'dev':'k5','repos',kit)
const entriesFile=code==='otel'?path.resolve(import.meta.dirname,'../decision2/mix.json'):path.join(S.entries.cur,kit,'entries.json')
const recentExpires=read(path.join(S.entries.cur,kit,'run.json')).recentExpires??null
const at=(code==='sql'?'2026-06-11':'2026-05-23')+'T05:00:00.000Z'
const dir=path.join(import.meta.dirname,label+code)
assert.ok(fs.existsSync(dir))
const d=runDirs(dir),ws=path.join(dir,'repo')
const env=privateEnv(d,hook,path.resolve(DEFAULT_HOOK,'../../..'))
const task=n=>read(path.join(root,'audit/decision1/otel/genai.json'))
const pin=task(names[0]).pin,remote=git(base,env,['config','--get','remote.origin.url'])
assert.ok(/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+$/u.test(remote))
assert.equal(git(base,env,['rev-parse','HEAD']),pin)
const actual=hook;assert.equal(git(ws,env,['rev-parse','HEAD']),pin)
function trial(hook,fixture){
 const sid='upgrade-'+fixture.id
 const transcriptDir=d.tmp
 const logCall=c=>fs.appendFileSync(path.join(dir,fixture.id+'-upgrade-trace.jsonl'),JSON.stringify(c)+'\n')
  const transcript = path.join(transcriptDir, sid + ".jsonl");
  fs.mkdirSync(transcriptDir, { recursive: true });
  fs.writeFileSync(transcript, "");
  const calls = [];
  const call = (tag, ev, extra) => {
    const t0 = Date.now();
    const r = spawnSync(hook, ["claude-code", ev], { cwd: ws, env, encoding: "utf8", windowsHide: true, timeout: 60000, maxBuffer: 64 << 20,
      input: JSON.stringify({ session_id: sid, cwd: ws, hook_event_name: ev, transcript_path: transcript, permission_mode: "default", ...extra }) });
    const raw = r.stdout ?? "";
    const record = { seq: calls.length, t0, tag, event: ev, target: tag.includes(" ") ? tag.slice(tag.indexOf(" ") + 1) : extra.tool_input?.command ?? null,
      rc: r.status, ms: Date.now() - t0, raw, stderr: r.stderr ?? "", error: r.error?.message ?? null, ...decode(raw, ev) };
    calls.push(record);
    logCall(record);
    // Replay is observational. Preserve a denied proposal and continue on fixed historical edits as a counterfactual.
    return record;
  };

 const f=fixture.first,src=fixture.files[f],lines=src.split('\n')
 const [start,end]=fixture.firstRange??[1,lines.length]
 let text=''
 for(let n=start;n<=end;n++){if(text.length+lines[n-1].length>14500)break;text+=lines[n-1]+'\n'}
 assert.ok(text.length>0&&fs.existsSync(fileIn(ws,f)))
 const input={file_path:fileIn(ws,f),offset:start,limit:text.split('\n').length-1}
 const read={tool_name:'Read',tool_input:input,tool_use_id:'toolu_r1'}
 call("start","SessionStart",{source:"startup",model:"claude-sonnet-5-5"})
 call("prompt","UserPromptSubmit",{prompt:fixture.task})
 call("preRead "+f,"PreToolUse",read)
 call("postRead "+f,"PostToolUse",{...read,tool_response:{type:'text',file:{filePath:input.file_path,content:text}}})
 call("read "+f,"PostToolBatch",{tool_calls:[{...read,tool_response:text}]})
 for(const c of calls)assert.ok(c.rc===0&&!c.error&&!c.malformed&&!c.denied&&!c.blocked&&!c.stderr&&decode(c.raw,c.event).text===c.text)
 return {id:fixture.id,f,exactFile:fs.readFileSync(input.file_path,'utf8')===src,content:createHash('sha256').update(text).digest('hex'),calls}
}


const data=task('genai'),before=read(path.join(dir,'result.json'))
for(const row of read(path.join(import.meta.dirname,'state/events.json')).rows){
 assert.equal(sha(path.join(ws,row.readme)),sha(path.join(import.meta.dirname,'state/cosmetic',row.readme)))
}
const rerun=trial(actual,{...data,id:'cosmetic'})
const norm=r=>r.calls.map(c=>c.text.replace(/^\[mex [a-f0-9]{24}\]/gm,'[mex]'))
assert.equal(rerun.content,before.results[0].content)
assert.ok(rerun.exactFile)
fs.writeFileSync(path.join(dir,'upgrade.json'),JSON.stringify({hook:sha(actual),rerun},null,2),{flag:'wx'})
console.log('first message',rerun.calls[4].text.slice(0,246))
assert.deepEqual(norm(rerun),norm(before.results.find(r=>r.id==='initial')))
console.log('matched first-read context')

