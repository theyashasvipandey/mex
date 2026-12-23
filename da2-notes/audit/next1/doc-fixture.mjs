import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
process.chdir(import.meta.dirname)
const home='docs-run'
fs.mkdirSync(home)
fs.mkdirSync(home+'/sql')
for(const f of ['runner.mjs','service.mjs'])fs.copyFileSync('../decision1/'+f,home+'/'+f,fs.constants.COPYFILE_EXCL)
const dir='a1sql/repo',pin='ea37df813592c6b34975045712c4865557fca66e'
const git=(...args)=>execFileSync('git',['-C',dir,...args],{encoding:'utf8',env:{...process.env,GIT_NO_LAZY_FETCH:'1',GIT_TERMINAL_PROMPT:'0'}})
assert.equal(git('rev-parse','HEAD').trim(),pin)
const impl='plugins/sqlfluff-templater-dbt/sqlfluff_templater_dbt/templater.py'
const first='docs/source/configuration/templating/dbt.rst'
const partner='docsv/configuration/templating/dbt.md'
const paths=git('ls-tree','-r','--name-only',pin,'--','docs/source/configuration','docsv/configuration',impl,'CONTRIBUTING.md','README.md').trim().split('\n').filter(x=>/\.(md|rst)$/.test(x)||x===impl)
const files=Object.fromEntries(paths.map(f=>{
 const body=git('show',pin+':'+f)
 assert.equal(fs.readFileSync(path.join(dir,f),'utf8'),body)
 return [f,body]
}))
assert.ok(files[first]&&files[partner]&&files[impl])
const tasks={
 docdefault:'The dbt templater guide gives misleading advice in the note about the default profile directory. It implies that simply omitting profiles_dir always selects the platform default. Check the implementation and correct that note wherever this advice is published. In that note itself, name profiles_dir, DBT_ENGINE_PROFILES_DIR and DBT_PROFILES_DIR in precedence order and explain when the dbt default applies. Retain the existing platform examples. Keep the patch limited to the inaccurate note.',
 docmarkup:'The Sphinx dbt templater guide uses interpreted text where inline literals are required in the note about the default profile directory. Change the three spans for profiles_dir, ~/.dbt/ and dbt debug --config-dir in that note to double-backtick reStructuredText literals. This is a Sphinx rendering fix only. Preserve all wording, indentation and line wrapping.'
}
for(const [id,task] of Object.entries(tasks))fs.writeFileSync(home+'/sql/'+id+'.json',JSON.stringify({id,task,first,partner,impl,firstRange:[70,111],pin,files}),{flag:'wx'})
console.log(paths.length,files[first].length,files[partner].length)
const src=fs.readFileSync('context.mjs','utf8')
const script=src.slice(0,src.indexOf("assert.equal(code,'otel');"))+
"assert.equal(code,'sql');const results=['docdefault','docmarkup'].map(name=>trial(actual,read(path.join(import.meta.dirname,'docs-run/sql/'+name+'.json'))))\n"+
src.slice(src.indexOf('const state={pin,at,cli:'))
fs.writeFileSync('doc-ctx.mjs',script,{flag:'wx'})
