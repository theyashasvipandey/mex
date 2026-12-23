import assert from 'node:assert/strict'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import {sha} from './ask.mjs'
const root=path.resolve(import.meta.dirname,'../../join')
const id=process.argv[2]
assert.match(id,/^build[0-9]+$/)
const snapshot=path.resolve(import.meta.dirname,'../../scratch/join/',id)
const manifest=snapshot+'.json'
const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8',windowsHide:true})
const from=git('ls-files','-z').split('\0').filter(Boolean)
const make=!fs.existsSync(snapshot)
if(make)fs.mkdirSync(snapshot)
const checks={}
for(const rel of from){
 const src=path.join(root,rel),dest=path.join(snapshot,rel)
 assert.ok(fs.lstatSync(src).isFile()&&dest.startsWith(snapshot+path.sep))
 if(make){
  fs.mkdirSync(path.dirname(dest),{recursive:true})
  fs.copyFileSync(src,dest,fs.constants.COPYFILE_EXCL)
 }
 checks[rel]=sha(fs.readFileSync(src))
 assert.equal(sha(fs.readFileSync(dest)),checks[rel],rel)
}
if(make){
 fs.symlinkSync(fs.realpathSync(path.join(root,'node_modules')),path.join(snapshot,'node_modules'),'junction')
 fs.writeFileSync(manifest,JSON.stringify(checks),{flag:'wx'})
}else assert.deepEqual(JSON.parse(fs.readFileSync(manifest)),checks)
console.log('tracked files verified',from.length,sha(JSON.stringify(checks)))
