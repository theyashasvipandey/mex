import fs from 'node:fs'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
process.chdir(import.meta.dirname)
const a=JSON.parse(fs.readFileSync('hits-before.json')).all
const out={}
for(const {name,hash} of a){
 if(out[hash])continue
 assert.match(hash,/^[a-f0-9]{40}$/)
 const args=['-C','../../scratch/nr/git/'+name+'.git','-c','core.quotepath=off','diff-tree','--no-commit-id','-r','--no-renames','--name-only','-z',hash+'^1',hash]
 try{
  const files=execFileSync('git',args,{encoding:'utf8',env:{...process.env,GIT_NO_LAZY_FETCH:'1',GIT_TERMINAL_PROMPT:'0'},windowsHide:true,maxBuffer:4<<20}).split('\0').filter(Boolean)
  out[hash]={name,files}
 }catch{out[hash]={name,files:null}}
}
console.log(Object.keys(out).length,Object.values(out).filter(x=>x.files===null).length)
if(fs.existsSync('paths.json'))assert.deepEqual(JSON.parse(fs.readFileSync('paths.json')),out)
else fs.writeFileSync('paths.json',JSON.stringify(out),{flag:'wx'})
