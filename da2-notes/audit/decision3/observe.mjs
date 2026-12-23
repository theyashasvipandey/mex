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
const hook=path.resolve(import.meta.dirname,'../next1/final.exe')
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
fs.mkdirSync(dir)
const d=runDirs(dir),ws=path.join(dir,'repo')
const env=privateEnv(d,hook,path.resolve(DEFAULT_HOOK,'../../..'))
const task=n=>read(path.join(root,'audit/decision1/otel/genai.json'))
const pin=task(names[0]).pin,remote=git(base,env,['config','--get','remote.origin.url'])
assert.ok(/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+$/u.test(remote))
assert.equal(git(base,env,['rev-parse','HEAD']),pin)
git(dir,env,['clone','--shared','--no-checkout',base,ws])
git(ws,env,['config','core.autocrlf','false'])
git(ws,env,['remote','set-url','origin',remote])
git(ws,env,['checkout','--detach',pin])
for(const p of ['.claude/settings.json','.claude/settings.local.json','.codex/config.toml'])assert.ok(!fs.existsSync(fileIn(ws,p)))
function copySeed(dir, ws) {
  // Only private copies of DB/WAL. Never open the original database or inherit launchers, paths or symlinks.
  const seed = path.join(dir, "seed"), dest = path.join(seed, ".mex");
  fs.mkdirSync(dest, { recursive: true });
  for (const name of ["record.db", "record.db-wal"]) {
    const src = path.join(S.homes, kit, ".mex", name);
    if (name === "record.db" || fs.existsSync(src)) fs.copyFileSync(src, path.join(dest, name), fs.constants.COPYFILE_EXCL);
  }
  const db = new DatabaseSync(path.join(dest, "record.db"));
  try {
    const projects = db.prepare("select distinct project_id from checkouts").all();
    if (projects.length !== 1 || !/^[gf]-[a-f0-9]{24}$/u.test(projects[0].project_id)) throw Error("bad seed identity");
    db.exec("DELETE FROM installs; DELETE FROM checkouts; DELETE FROM usage_files;");
    db.prepare("UPDATE projects SET root_path=?").run(ws);
    db.prepare("INSERT INTO checkouts(project_id,path) VALUES (?,?)").run(projects[0].project_id, ws.toLowerCase());
  } finally { db.close(); }
  return seed;
}
  const seed = copySeed(dir, ws);
  if (fs.existsSync(d.home) || path.dirname(d.home) !== dir) throw Error("expected fresh private home");
  const install = await installHome({ src: seed, dest: d.home, entriesFile, product });
  const setup = setupCheckout({ product, env, checkout: ws });
  const registered = checkoutRow(d.home, ws);
  if (setup.setup.rc !== 0 || !setup.native || registered?.project_id !== install.project)
    throw Error("setup failed or project mismatch " + JSON.stringify({ code: setup.setup.rc, native: setup.native, registered, expected: install.project, err: setup.setup.err.slice(-300) }));
  const config = read(path.join(d.claude, "settings.json"));
  const actual = fileIn(d.home, ".mex/bin/mex-hook.exe");
  if (config.hooks.SessionStart[0].hooks[0].command.toLowerCase() !== actual.toLowerCase() ||
      path.relative(actual, fs.realpathSync(actual))) throw Error("setup hook path outside private home");
  if (sha(actual) !== sha(hook)) fs.copyFileSync(hook, actual);
  if (sha(actual) !== sha(hook)) throw Error("installed binary mismatch");
  const clock = setClock({ home: d.home, sessionDate: at, recentExpires });
  const refresh = refreshAtBase({ product, hook: actual, env, checkout: ws, projectId: registered.project_id });
  if (Object.values(refresh).some(s => s.rc !== 0)) throw Error("failed refresh " + JSON.stringify(refresh).slice(-600));

function trial(hook,fixture){
 const sid='early-'+fixture.id
 const transcriptDir=d.tmp
 const logCall=c=>fs.appendFileSync(path.join(dir,fixture.id+'-trace.jsonl'),JSON.stringify(c)+'\n')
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

const data=task('genai')
const events=read(path.join(import.meta.dirname,'state/events.json'))
const results=[]
for(const stage of ['initial','reversal','cosmetic']){
  const source=path.join(import.meta.dirname,'state',stage)
  for(const t of events.rows){
    const name=t.readme
    const dest=fileIn(ws,name)
    assert.equal(fs.realpathSync(dest),dest)
    const orig=fs.readFileSync(path.join(import.meta.dirname,'state/initial',name),'utf8')
    if(stage==='initial')assert.equal(fs.readFileSync(dest,'utf8').replaceAll('\r\n','\n'),orig)
    else fs.writeFileSync(dest,fs.readFileSync(path.join(source,name)))
  }
  const item=trial(actual,{...data,id:stage})
  assert.ok(item.exactFile)
  results.push(item)
  console.log(stage,item.calls.map(x=>x.text.length),item.calls.at(-1).text.includes('Package guidance'))
}
const state={pin,at,hook:sha(actual),entries:sha(entriesFile),results}
fs.writeFileSync(path.join(dir,'result.json'),JSON.stringify(state,null,2),{flag:'wx'})
