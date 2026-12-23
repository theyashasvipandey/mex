import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {runDirs,setupCheckout,checkoutRow,refreshAtBase,DEFAULT_HOOK} from '../../nr/lib/state.mjs'
import {privateEnv,localFiles,git,fileIn} from '../practice-lib.mjs'
import {load,save,digest,sha} from '../outcome-16/grade.mjs'
process.chdir(import.meta.dirname)
const [tag,repo,parent,file]=process.argv.slice(2)
assert.match(tag,/^[a-z0-9-]+$/)
assert(['click','sqlfluff','otel-python-contrib','insforge'].includes(repo))
assert.match(parent,/^[a-f0-9]{40}$/)
const m='extension/inventory-'+repo+'.json',data=load(m)
const product=path.resolve('../../join'),hook=path.resolve('../outcome-16/final.exe')
assert.equal(digest(hook),'4696dda85f62151d4f8d05e865080d56a8af6f1a5c5544b5c7881a1e9fd006e5')
const out=path.resolve('wave2',tag)
fs.mkdirSync(out)
const d=runDirs(out),ws=path.join(out,'repo')
const env={...privateEnv(d,hook,path.resolve(DEFAULT_HOOK,'../../..')),GIT_OPTIONAL_LOCKS:'0'}
const src=path.resolve(data.home),dir=path.join(d.home,'.mex'),project=data.project
assert.match(project,/^g-[a-f0-9]{24}$/)
const [row]=localFiles(ws,env,data.bare,{files:[file],baseSha:parent,headSha:parent})
assert(row.before?.length&&git(ws,env,['rev-parse','HEAD'])===parent)
git(ws,env,['merge-base','--is-ancestor',data.pin,parent])
for(const f of ['.claude/settings.json','.claude/settings.local.json','.codex/config.toml'])assert(!fs.existsSync(fileIn(ws,f)))
fs.mkdirSync(dir,{recursive:true})
function copy(name){
 const a=fileIn(src,name),b=path.resolve(dir,name)
 assert(b.startsWith(dir+path.sep))
 fs.mkdirSync(path.dirname(b),{recursive:true})
 fs.copyFileSync(a,b,fs.constants.COPYFILE_EXCL)
 assert.equal(digest(a),digest(b));return digest(b)
}
const inventory={}
for(const [key,entry] of Object.entries(data.eligible)){
 assert.match(key,/^mx_deep[a-f0-9]+$/)
 assert(!entry.legacyRecent)
 assert.equal(entry.relative,'projects/'+project+'/notes/'+key+'.md')
 assert.equal('sha256:'+copy(entry.relative),entry.hash)
 inventory[key]=entry.hash
}
assert(Object.keys(inventory).length)
const seed=copy('record.db')
if(fs.existsSync(path.join(src,'record.db-wal')))copy('record.db-wal')
const db=new DatabaseSync(path.join(dir,'record.db'))
try{
 assert.deepEqual(db.prepare('select distinct project_id id from checkouts').all().map(t=>t.id),[project])
 db.exec('DELETE FROM installs; DELETE FROM checkouts; DELETE FROM usage_files;')
 db.prepare('UPDATE projects SET root_path=?').run(ws)
 db.prepare('INSERT INTO checkouts(project_id,path) VALUES (?,?)').run(project,ws.toLowerCase())
 db.prepare("DELETE FROM settings WHERE key='learning.deep.recent.v1'").run()
 const settings=db.prepare('SELECT value FROM settings WHERE scope=? AND key=?')
 for(const [key,h] of Object.entries(inventory)){
   for(const k of ['learning.deep.note.','knowledge.gate.'])assert.equal(JSON.parse(settings.get(project,k+key).value).hash,h)
   assert(JSON.parse(settings.get(project,'knowledge.verified.'+key).value).at)
 }
}finally{db.close()}
fs.writeFileSync(path.join(dir,'location'),dir.toLowerCase(),{flag:'wx'})
const setup=setupCheckout({product,env,checkout:ws})
save(path.join(out,'setup.json'),setup)
assert.equal(setup.setup.rc,0,setup.setup.err.slice(-550))
assert(setup.native)
assert.equal(checkoutRow(d.home,ws)?.project_id,project)
const actual=fileIn(d.home,'.mex/bin/mex-hook.exe')
if(digest(actual)!==digest(hook))fs.copyFileSync(hook,actual)
assert.equal(digest(actual),digest(hook))
const refresh=refreshAtBase({product,hook:actual,env,checkout:ws,projectId:project,only:['index','stage']})
save(path.join(out,'refresh.json'),refresh)
for(const [k,v] of Object.entries(refresh))assert.equal(v.rc,0,k+' '+v.err.slice(-500))
assert(fs.readFileSync(fileIn(ws,file)).equals(row.before))
for(const [key,h] of Object.entries(inventory))assert.equal('sha256:'+digest(path.join(dir,data.eligible[key].relative)),h)
const list=['record.db','hook-checkouts','index-checkouts','projects']
const files={}
for(const f of list){
 const p=path.join(dir,f)
 if(!fs.existsSync(p))continue
 for(const name of fs.statSync(p).isFile()?[f]:fs.readdirSync(p,{recursive:true}).map(a=>path.join(f,a))){
   const b=path.join(dir,name);assert(!fs.lstatSync(b).isSymbolicLink())
   if(fs.statSync(b).isFile())files[name]=digest(b)
 }
}
assert(!fs.existsSync(path.join(dir,'record.db-wal'))||!fs.statSync(path.join(dir,'record.db-wal')).size)
save(path.join(out,'ready.json'),{tag,script:digest('stage-wide.mjs'),m,manifest:digest(m),seed,repo,project,ws,parent,file,blob:sha(row.before),cli:digest(path.join(product,'dist/cli.js')),bin:digest(actual),inventory,files})
console.log(tag,'registered and indexed',Object.keys(files).length,Object.keys(inventory).length)
