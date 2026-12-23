import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
process.chdir(import.meta.dirname)
const src=fs.readFileSync('observe.mjs','utf8')
const script=(src.slice(0,src.indexOf("git(dir,env,['clone'"))+"const actual=hook;assert.equal(git(ws,env,['rev-parse','HEAD']),pin)\n"+src.slice(src.indexOf('function trial(hook,fixture)'),src.indexOf('const data=task'))).replace('../next1/final.exe','fixed.exe').replace('fs.mkdirSync(dir)','assert.ok(fs.existsSync(dir))').replace("const sid='early-'","const sid='retake-'").replace("fixture.id+'-trace.jsonl'","fixture.id+'-verify-trace.jsonl'")
const tail=`
const data=task('genai'),before=read(path.join(dir,'result.json'))
for(const row of read(path.join(import.meta.dirname,'state/events.json')).rows){
 assert.equal(sha(path.join(ws,row.readme)),sha(path.join(import.meta.dirname,'state/cosmetic',row.readme)))
}
const rerun=trial(actual,{...data,id:'cosmetic'})
const norm=r=>r.calls.map(c=>c.text.replace(/^\\[mex [a-f0-9]{24}\\]/gm,'[mex]'))
assert.equal(rerun.content,before.results[0].content)
assert.ok(rerun.exactFile)
fs.writeFileSync(path.join(dir,'retake.json'),JSON.stringify({hook:sha(actual),rerun},null,2),{flag:'wx'})
console.log('first message',rerun.calls[4].text.slice(0,246))
assert.deepEqual(norm(rerun),norm(before.results.find(r=>r.id==='initial')))
console.log('matched first-read context')
`
fs.writeFileSync('again.mjs',script+tail,{flag:'wx'})
