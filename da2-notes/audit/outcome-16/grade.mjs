import {getQuickJS} from './engine/node_modules/quickjs-emscripten/dist/index.mjs'
import ts from '../../join/node_modules/typescript/lib/typescript.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
export const dir=import.meta.dirname
export const sha=b=>createHash('sha256').update(b).digest('hex')
export const digest=f=>sha(fs.readFileSync(f))
export const load=f=>JSON.parse(fs.readFileSync(f,'utf8'))
export const save=(f,val)=>{const b=JSON.stringify(val,null,2)+'\n'; if(fs.existsSync(f))assert.equal(fs.readFileSync(f,'utf8'),b);else fs.writeFileSync(f,b,{flag:'wx'})}
export const git=(q,args)=>execFileSync('git',['--no-replace-objects','--no-optional-locks','-C',path.resolve(dir,'../serve-15/reads/inputs',q.repo,'tree'),...args],{encoding:'utf8',env:{...process.env,GIT_OPTIONAL_LOCKS:'0',GIT_NO_LAZY_FETCH:'1',GIT_ALLOW_PROTOCOL:'file'},windowsHide:true,timeout:15000,maxBuffer:12<<20})
const QuickJS=await getQuickJS()
function isolated(script){
 const rt=QuickJS.newRuntime();rt.setMemoryLimit(16*1024*1024);rt.setMaxStackSize(384*1024)
 const end=Date.now()+350
 rt.setInterruptHandler(()=>Date.now()>end)
 const vm=rt.newContext()
 try{
   const src='let outcome; const record = JSON.stringify.bind(JSON); Promise.resolve((function(){\n'+script+'\n})()).then(a=>{outcome=record(a)},()=>{});'
   const val=vm.evalCode(src);if(val.error){val.error.dispose();return null}
   val.value.dispose()
   const tasks=rt.executePendingJobs(100)
   if(tasks.error){tasks.error.dispose();return null}
   const v=vm.evalCode('typeof outcome==="string"&&outcome.length<500 ? outcome : "null"')
   if(v.error){v.error.dispose();return null}
   const output=vm.getString(v.value);v.value.dispose()
   return JSON.parse(output)
 }finally{vm.dispose();rt.dispose()}
}
function yaml(s){
 const lines=s.trim().split(/\r?\n/)
 if(lines.shift()!=='---'||lines.pop()!=='---')throw Error('delimiter')
 const pairs=Object.create(null)
 for(const line of lines){
   if(!line.trim())continue
   const m=line.match(/^([a-zA-Z]+):\s+(.+?)\s*$/)
   if(!m||Object.hasOwn(pairs,m[1]))throw Error('scalar')
   const v=m[2]; pairs[m[1]]=v[0]==='"'?JSON.parse(v):v.startsWith("'")&&v.endsWith("'")?v.slice(1,-1).replaceAll("''","'"):v
 }
 return pairs
}
const files=new Map()
export function grade(q,answer){
 const fail=(reason)=>({checks:q.labels.map(()=>false),syntax:false,ok:false,reason})
 if(typeof answer!=='string'||!answer.trim()||answer.length>9000)return fail('missing or oversized patch')
 if(!files.has(q.id)){
   const s=git(q,['show',q.parent+':'+q.f]);assert.equal(sha(s),q.fileSha);files.set(q.id,s)
 }
 const patched=files.get(q.id).replace(q.before,()=>answer)
 let checks
 try{
  if(q.kind==='manifest'){
    const b=JSON.parse(files.get(q.id)),o=JSON.parse(patched)
    const dev=o.devDependencies||{},cmd=o.scripts?.test||''
    checks=[!!cmd,/^(?:pnpm (?:exec )?)?vitest (?:run|--run)$/.test(cmd.trim()),typeof dev.vitest==='string'&&!!dev.vitest,
      ['@testing-library/dom','@testing-library/react','jsdom','react','react-dom'].every(n=>typeof dev[n]==='string'&&!!dev[n]),
      ['scripts','devDependencies'].every(k=>Object.keys(b[k]).every(n=>b[k][n]===o[k]?.[n]))&&Object.keys(b).filter(k=>!['scripts','devDependencies'].includes(k)).every(k=>JSON.stringify(b[k])===JSON.stringify(o[k]))]
  }else if(q.kind==='mdx'){
    const o=yaml(answer)
    checks=[o.title==='Multi-tenant notifications in Novu',/context/i.test(o.description)&&/rout/i.test(o.description),o.sidebarTitle==='Multi-tenancy',Object.keys(o).every(k=>['description','title','sidebarTitle'].includes(k))]
  }else{
    const file=ts.createSourceFile(q.f,patched,ts.ScriptTarget.Latest,true)
    if(file.parseDiagnostics.length)return fail('file syntax')
    const built=ts.transpileModule(q.setup+'\n'+answer+'\n'+q.test,{reportDiagnostics:true,compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.None}})
    if(built.diagnostics.some(d=>d.category===ts.DiagnosticCategory.Error))return fail('fixture syntax')
    checks=isolated(built.outputText)
  }
 }catch{return fail('invalid content')}
 if(!Array.isArray(checks)||checks.length!==q.labels.length||checks.some(b=>typeof b!=='boolean'))return {checks:q.labels.map(()=>false),syntax:true,ok:false,reason:'execution'}
 return {checks,syntax:true,ok:checks.every(Boolean)}
}
if(path.resolve(process.argv[1])===import.meta.filename){
 process.chdir(dir)
 const input=process.argv[2]
 const proof=load(input+'.json').map(q=>{
   const before=grade(q,q.before),after=grade(q,q.after)
   console.log(q.id,before.checks.map(Number).join(''),after.checks.map(Number).join(''),before.reason,after.reason)
   assert(before.syntax&&!before.ok&&after.ok)
   if(q.parentChecks)assert.deepEqual(before.checks,q.parentChecks)
   return {id:q.id,before,after}
 })
 save(input+'-proof.json',{grading:digest('grade.mjs'),cases:digest(input+'.json'),proof})
}
