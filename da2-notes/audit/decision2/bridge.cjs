const fs=require('fs'),p=require('path'),cp=require('child_process')
const input=fs.readFileSync(0,'utf8'),event=process.argv[2]
const here=p.resolve(process.env.MEX_HOME)
if(!here.startsWith(__dirname+p.sep+'case-')||process.cwd().toLowerCase()!==p.join(here,'repo').toLowerCase())process.exit(2)
const r=cp.spawnSync(p.join(__dirname,'release.exe'),['claude-code',event],{input,windowsHide:true,timeout:8000,encoding:'utf8'})
const wire=JSON.parse(input)
const reads=(wire.tool_calls??[wire]).filter(x=>x.tool_name==='Read').map(x=>x.tool_input?.file_path)
fs.appendFileSync(p.join(here,'receipts.jsonl'),JSON.stringify({event,reads,exit:r.status,out:r.stdout})+'\n')
process.stdout.write(r.stdout||'{}')
