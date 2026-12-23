import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {SETS} from '../../nr/lib/sets.mjs'
import assert from 'node:assert/strict'
process.chdir(import.meta.dirname)
const read=f=>JSON.parse(fs.readFileSync(f)),sha=b=>createHash('sha256').update(b).digest('hex')
const prior=read('../int.json')
const projects={}
for(const [name,ref] of Object.entries(prior.repos)){
 const set=name.split('-')[0],kit=name.slice(set.length+1)
 assert.ok(['dev','v5'].includes(set))
 if(kit==='solace-nisshi')continue
 const raw=fs.readFileSync('../../scratch/nr/run/int/'+name+'/dump.jsonl')
 assert.equal(sha(raw),ref.dumpSha)
 const bytes=fs.readFileSync(SETS[set].entries.cur+'/'+kit+'/entries.json')
 assert.equal(sha(bytes),ref.entriesSha)
 const entries=JSON.parse(bytes).map(x=>({mex:x.mex}))
 const records=raw.toString().trim().split('\n').map(l=>JSON.parse(l))
 const valid=new Set(prior.records.filter(x=>x.name===name&&!x.reason&&x.events?.length).map(x=>x.pr))
 const dates=[...new Set(entries.map(x=>x.mex.created))].sort()
 const histories={},pairs=[],errors=[]
 for(const x of records){
  if(!valid.has(x.pr)||!x.base)continue
  if(!histories[x.base]){
   assert.match(x.base,/^[a-f0-9]{40}$/)
   try{
    const hist=execFileSync('git',['-C','../../scratch/nr/git/'+name+'.git','log','-32','--format=%H%x00%cI%x00%P%x00%s%x00%b%x00','--since='+dates[0]+'T00:00:00Z',x.base],{encoding:'utf8',maxBuffer:131072,windowsHide:true,env:{...process.env,GIT_NO_LAZY_FETCH:'1',GIT_TERMINAL_PROMPT:'0'}}).split('\0')
    const titles=[]
    for(let i=0;i+4<hist.length;i+=5){
     const [hash,date,parents,s,b]=hist.slice(i,i+5).map(x=>x.trim())
     const title=parents.includes(' ')&&/^Merge pull request #\d+/.test(s)?b.split('\n').find(l=>l.trim())??'':s
     titles.push({hash,date,title})
    }
    histories[x.base]=titles
   }catch{errors.push(x.base);continue}
  }
  pairs.push({pr:x.pr,base:x.base})
 }
 projects[name]={entries,dates,histories,pairs,errors}
 console.log(name,entries.length,pairs.length,Object.keys(histories).length,dates,errors.length)
}
const out='titles.json'
if(fs.existsSync(out))assert.deepEqual(read(out),projects)
else fs.writeFileSync(out,JSON.stringify(projects),{flag:'wx'})
