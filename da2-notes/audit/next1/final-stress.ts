import {fixture,judgeRequest,runLearning,nativeRequest,initialState} from './helpers'
import {execFile} from 'node:child_process'
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs'
import {dirname,join} from 'node:path'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const label=process.env.STUDY,home='C:/mex-test-tmp/da2/audit/next1'
assert.match(label,/^[0-9a-z-]+$/)
const data=JSON.parse(readFileSync(join(home,'../decision1/otel/genai.json'),'utf8'))
const exe=process.env.EXE??join(home,'../decision2/ordered.exe')
const f=fixture(),file=join(f.root,data.first)
const log=join(home,label+'.json')
assert.ok(!existsSync(log))
console.log(label,f.base,exe)
try{
 for(const [name,body] of Object.entries(data.files)){const p=join(f.root,name);mkdirSync(dirname(p),{recursive:true});writeFileSync(p,body as string)}
 f.git('add','.');f.git('-c','commit.gpgsign=false','commit','-qm','Pinned files')
 await f.index()
 const head=f.git('rev-parse','HEAD')
 await runLearning({...f,head},async()=>{throw Error('model')},{...initialState(),version:33,phase:'finish'})
 await nativeRequest({...judgeRequest(f),action:'evaluate',store:true})
}finally{f.close()}
const receipts=[]
const call=(n:number,w:number,repeat=false)=>new Promise<void>(resolve=>{
 const start=performance.now(),codex=n%2===0,agent=codex?'codex':'claude-code',event=codex?'PostToolUse':'PostToolBatch'
 const session_id='t-'+w+'-'+n,tool_response=data.files[data.first].slice(0,1400)
 const read=codex?{tool_name:'exec_command',tool_use_id:'e'+n,tool_input:{command:'cat '+data.first},tool_response:'Exit code: 0\nOutput:\n'+tool_response}:{tool_calls:[{tool_name:'Read',tool_use_id:'e'+n,tool_input:{file_path:file},tool_response}]}
 const proc=execFile(exe,[agent,event,'--delivery-trace'],{env:{...process.env,MEX_HOME:f.base,MEX_OFFLINE:'1',MEX_HOOK_BINARY:exe,MEX_BACKGROUND:'0'},cwd:f.root,windowsHide:true,encoding:'utf8',timeout:9000},(error,reply,err)=>{
   const trace=Object.fromEntries([...err.matchAll(/delivery phase ([\w-]+) (\d+)/g)].map(x=>[x[1],(+x[2]/1e6)]))
   receipts.push({w,n,agent,repeat,error:error?.message,ms:Math.round(performance.now()-start),trace,err:err.replace(/delivery phase [\w-]+ \d+\s*/g,'').slice(0,240),reply,ok:!error&&reply.includes(data.cards.B)!==repeat})
   resolve()
 })
 proc.stdin?.end(JSON.stringify({session_id,cwd:f.root,hook_event_name:event,...read}))
})
for(const w of [1,3,6]){
 const count=w===1?36:w===3?90:120
 let at=0
 await Promise.all(Array.from({length:w},async()=>{while(at<count){const n=at++;await call(n,w)}}))
 const subset=receipts.filter(x=>x.w===w)
 const pct=(f,q=.95)=>{const xs=subset.map(f).filter(Number.isFinite).sort((a,b)=>a-b);return xs[Math.floor(q*xs.length)]}
 console.log(w,count,subset.filter(x=>x.ok).length,'p95',pct(x=>x.ms),'failed',subset.filter(x=>!x.ok).slice(0,3).map(x=>x.err))
 const ok=subset.filter(x=>x.ok).slice(0,8)
 for(const x of ok)await call(x.n,w,true)
}
writeFileSync(log,JSON.stringify({sha:createHash('sha256').update(readFileSync(exe)).digest('hex'),base:f.base,receipts},null,2),{flag:'wx'})
console.log('failures including repeats',receipts.filter(x=>!x.ok).length)
