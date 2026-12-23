import fs from 'node:fs'
import path from 'node:path'
import {createHash} from 'node:crypto'
import readline from 'node:readline'
const sha=data=>createHash('sha256').update(data).digest('hex')
const root=import.meta.dirname
const dir=path.resolve(process.argv[2])
if(path.dirname(dir)!==path.join(root,'sessions'))throw Error('expected private session')
const {fixture,arm,digest,extra}=JSON.parse(fs.readFileSync(path.join(dir,'plan.json')))
const body=fs.readFileSync(path.resolve(root,fixture))
if(sha(body)!==digest)throw Error('changed fixture')
const data=JSON.parse(body),files=data.files
const log=path.join(dir,'events.ndjson')
const record=row=>fs.appendFileSync(log,JSON.stringify({time:Date.now(),...row})+'\n')
const send=(id,result)=>process.stdout.write(JSON.stringify({jsonrpc:'2.0',id,result})+'\n')
const fail=(id,code,message)=>process.stdout.write(JSON.stringify({jsonrpc:'2.0',id,error:{code,message}})+'\n')
const tool=(name,description,properties={},required=[])=>({name,description,inputSchema:{type:'object',properties,required,additionalProperties:false},annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:false,openWorldHint:false}})
const str={type:'string'},num={type:'integer',minimum:1}
const tools=[
 tool('begin','Open the initial code region for this workspace. Call once, by itself, before any other action.'),
 tool('read','Read a workspace file, lines numbered from 1. Optional start and end inclusive. Request a later range if truncated.',{path:str,start:num,end:num},['path']),
 tool('search','Search paths and lines for one literal substring, case insensitive, ranked by exact and repeated matches. Empty string lists file paths.',{query:str},['query'])]
let n=0,started=false
const chunk=(file,start=1,end)=>{
 if(!Object.hasOwn(files,file)||!file||typeof file!=='string')throw Error('Path unavailable in this snapshot')
 const lines=files[file].split('\n')
 end??=lines.length
 if(!Number.isInteger(start)||!Number.isInteger(end)||start<1||start>lines.length||end<start)throw Error('Invalid range')
 let text='',last=start-1
 for(let i=start;i<=Math.min(end,lines.length);i++){
  if(text.length+lines[i-1].length>14500)break
  text+=lines[i-1]+'\n';last=i
 }
 if(last<start)throw Error('Single line too long')
 return {start,last,file,text:file+' lines '+start+'-'+last+' of '+lines.length+'\n'+text}
}
function find(q){
 if(typeof q!=='string'||q.length>160)throw Error('Expected a short literal query')
 q=q.toLowerCase().trim()
 const names=Object.keys(files).sort()
 if(!q)return names.join('\n').slice(0,7000)
 const rows=[]
 for(const f of names){
  if(f.toLowerCase().includes(q))rows.push({s:20,text:f})
  for(const [i,l] of files[f].split('\n').entries()){
   const t=l.toLowerCase(),p=t.indexOf(q)
   if(p===-1)continue
   const start=Math.max(0,p-120)
   rows.push({s:(t.trim()===q?10:0)+Math.min(5,t.split(q).length-1),text:f+':'+(i+1)+' '+l.slice(start,start+306)})
  }
 }
 return rows.length?rows.sort((a,b)=>b.s-a.s).slice(0,20).map(r=>r.text).join('\n'):'No matches'
}
function call(id,name,args){
 n++
 try{
  if(n>14)throw Error('Inspection limit reached. Return final answer.')
  if(!started&&name!=='begin')throw Error('Use begin first, alone')
  let text,range,card=''
  if(name==='begin'){
   if(started)throw Error('Initial code already supplied. Use read.')
   range=chunk(data.first,...(data.firstRange??[]))
   started=true
   if(data.firstRange&&range.last!==data.firstRange[1])throw Error('Opening window did not fit')
   // Controlled intervention only after a successful read. Keep the file bytes identical.
   card=extra??data.cards[arm]
   text=range.text
  }else if(name==='read'){range=chunk(args.path,args.start,args.end);text=range.text}
  else if(name==='search'){text=find(args.query)}
  else throw Error('Unsupported tool')
  const content=[{type:'text',text}]
  if(card)content.push({type:'text',text:'Project context\n'+card})
  record({n,name,args,range:range&&[range.file,range.start,range.last],chars:text.length,sha:sha(text),card:card||'',sentSha:sha(JSON.stringify(content))})
  send(id,{content})
 }catch(e){
  record({n,name,error:e.message})
  send(id,{content:[{type:'text',text:e.message}],isError:true})
 }
}
for await(const line of readline.createInterface({input:process.stdin})){
 let r
 try{r=JSON.parse(line)}catch{continue}
 const {id,method,params}=r
 if(id==null)continue
 if(method==='initialize')send(id,{protocolVersion:params.protocolVersion,capabilities:{tools:{}},serverInfo:{name:'workspace',version:'1.0'}})
 else if(method==='tools/list')send(id,{tools})
 else if(method==='tools/call')call(id,params.name,params.arguments??{})
 else if(method==='ping')send(id,{})
 else if(method==='resources/list')send(id,{resources:[]})
 else if(method==='resources/templates/list')send(id,{resourceTemplates:[]})
 else fail(id,-32601,'Unsupported request')
}
