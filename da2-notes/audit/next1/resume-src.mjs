import fs from 'node:fs'
import assert from 'node:assert/strict'
let s=fs.readFileSync('first.mjs','utf8').replaceAll('\r\n','\n')
s=s.replace("fs.mkdirSync(dir)","assert.ok(!fs.existsSync(path.join(dir,'result.json')))")
s=s.slice(0,s.indexOf('git(dir,env'))+"assert.equal(git(ws,env,['rev-parse','HEAD']),pin)\n"+s.slice(s.indexOf('for(const p of ['))
s=s.slice(0,s.indexOf('  const seed = copySeed'))+"const registered=checkoutRow(d.home,ws);assert.ok(registered.project_id)\n"+s.slice(s.indexOf('  const config = read'))
s=s.slice(0,s.indexOf('  const clock = setClock'))+"const clock='already set for '+at, refresh='already refreshed'\n"+s.slice(s.indexOf('function trial('))
fs.writeFileSync('resume.mjs',s,{flag:'wx'})
