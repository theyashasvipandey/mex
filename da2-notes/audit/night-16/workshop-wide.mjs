import fs from 'node:fs'
import path from 'node:path'
import readline from 'node:readline'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {privateEnv,git} from '../practice-lib.mjs'
const here=import.meta.dirname
process.chdir(here)
const [slot,stamp,py]=process.argv.slice(2)
assert(/^h(?:0[7-9]|1[0-9])$/.test(slot)&&/^[a-z0-9-]+$/.test(stamp))
const run=path.resolve('sessions',stamp),toolslog=path.join(run,'calls.jsonl')
const log=o=>fs.appendFileSync(toolslog,JSON.stringify(o)+'\n')
const sha=t=>createHash('sha256').update(t).digest('hex')
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'))
assert.equal(sha(fs.readFileSync('extension/cases.json')),'7ed9e499647c90383aafcbfe6496fa87c52fd8ab04d6dbfbf4bc21276c024f6c')
assert.equal(sha(fs.readFileSync('extension/grade.py')),'511326ba124ca99bab0f051a3b997b10ff50008b65c9f3e34c84df760519a0d7')
const q=read('extension/cases.json').find(v=>v.id===slot)
const d={home:run,user:run,tmp:run,local:run,claude:run,codex:run,copilot:run}
const env=privateEnv(d,'','')
const root=path.resolve(read('extension/inventory-'+q.repo+'.json').bare)
assert(root.startsWith(path.resolve('../../scratch/nr/git')+path.sep))
const rel=s=>typeof s==='string'&&s.length<225&&/^(?:[\w@-]+\/)*[\w@-]+(?:\.[\w-]+)*\.(?:py|md|rst|ini|toml|cfg|txt)$/.test(s)&&!/(?:^|\/)(?:secrets?|token|password|credential|auth|settings|config)\./i.test(s)
const clean=s=>s.replace(/(?:ghp_|sk-|github_pat_)[\w-]{18,}|-----BEGIN [^\n]*PRIVATE KEY-----[\s\S]*/g,'[redacted]')
const tools=[
 {name:'read_source',description:'Read up to 70 lines of a public source or text file by relative path. Use one-based line numbers.',inputSchema:{type:'object',properties:{path:{type:'string'},line:{type:'integer'}},required:['path'],additionalProperties:false}},
 {name:'find_text',description:'Search a literal phrase or identifier in public source and documentation at this revision. Up to twelve hits.',inputSchema:{type:'object',properties:{text:{type:'string'}},required:['text'],additionalProperties:false}},
 {name:'save_patch',description:'Replace the single marked span, preserving indentation. Saves your entire replacement and returns the smoke check. Submit once, with one optional correction. Only the last submission counts.',inputSchema:{type:'object',properties:{code:{type:'string'}},required:['code'],additionalProperties:false}}]
let searches=0,edits=0
const output=(text,isError=false)=>({content:[{type:'text',text}],isError})
function call(name,args){
 if(name==='save_patch'){
  if(edits===2)return output('Both patch submissions already used.',true)
  if(typeof args.code!=='string'||args.code.length>9000||args.code.includes('\0'))return output('Invalid code or too long.',true)
  const file=path.join(run,'submission-'+(edits+1)+'.json')
  fs.writeFileSync(file,JSON.stringify([{id:q.id,code:args.code}]),{flag:'wx'})
  const [r]=JSON.parse(execFileSync(py,['-B',path.resolve('extension/grade.py'),file],{windowsHide:true,cwd:run,timeout:48000,encoding:'utf8'}))
  edits++
  const msg={saved:true,syntax:r.syntax,smoke:r.smoke,remaining:2-edits}
  log({name,code:sha(args.code),...msg})
  return output(JSON.stringify(msg))
 }
 if(++searches>4)return output('All four lookups used. Submit your patch.',true)
 const readFile=name==='read_source'
 let answer=''
 if(readFile&&rel(args.path)){
   const line=Math.max(1,Math.min(50000,Math.trunc(Number(args.line)||1)))
   const raw=git(root,env,['cat-file','blob',q.parent+':'+args.path],true)
   answer=raw.toString('utf8').split('\n').slice(line-1,line+69).join('\n').slice(0,3600)
 }else if(name==='find_text'&&typeof args.text==='string'&&args.text.trim().length>=4&&args.text.length<=90&&!/[\0\r\n]/.test(args.text)){
   const lines=git(root,env,['grep','--threads=1','--no-color','-I','-n','-F','--no-textconv','-m','2','-e',args.text,q.parent,'--','*.py','*.ini','*.toml','*.md','*.rst','*.cfg'])
   answer=lines.split('\n').filter(l=>l.startsWith(q.parent+':')).map(l=>l.slice(q.parent.length+1)).filter(s=>rel(s.split(':')[0])).slice(0,12).map(s=>s.slice(0,250)).join('\n')
 }
 log({name,query:sha(JSON.stringify(args)),bytes:answer.length})
 return output(clean(answer)||'No matching public source.')
}
const emit=(id,result)=>process.stdout.write(JSON.stringify({jsonrpc:'2.0',id,result})+'\n')
for await (const line of readline.createInterface({input:process.stdin})){
 if(line.length>128000)continue
 let r
 try{r=JSON.parse(line)}catch{continue}
 if(!Object.hasOwn(r,'id'))continue
 if(r.method==='initialize'){emit(r.id,{protocolVersion:r.params.protocolVersion,capabilities:{tools:{}},serverInfo:{name:'workshop',version:'1.0.0'}});continue}
 if(r.method==='tools/list'){emit(r.id,{tools});continue}
 if(r.method==='tools/call'){
   try{emit(r.id,call(r.params.name,r.params.arguments??{}))}catch(e){log({name:r.params.name,error:e.code||'failed'});emit(r.id,output('Operation unavailable for this input.',true))}
   continue
 }
 if(r.method==='ping'){emit(r.id,{});continue}
 process.stdout.write(JSON.stringify({jsonrpc:'2.0',id:r.id,error:{code:-32601,message:'Method not found'}})+'\n')
}
