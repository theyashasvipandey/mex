import fs from 'node:fs'
import assert from 'node:assert/strict'
import {sha} from '../round2/ask.mjs'
import {parseGateWithCounts} from '../../scratch/join/version5/g37.mjs'
const rows=JSON.parse(fs.readFileSync('audit/third/guides38.json'))
const result=[]
for(const {kit,check,key,prompt,group,evidence} of rows){
 if(rows.filter(x=>x.key===key).length>1) continue
 for(const family of ['claude','codex']){
  const f='audit/round2/'+key+'-'+family+'.json'
  if(!fs.existsSync(f)){console.log('waiting',f);continue}
  const {model,effort,fingerprint,response}=JSON.parse(fs.readFileSync(f))
  const system=fs.readFileSync('audit/round2/system.txt','utf8')
  assert.equal(fingerprint,sha(JSON.stringify({family,model,effort,system,prompt})))
  const parsed=parseGateWithCounts(response,group,{...evidence,named:new Map(evidence.named),guides:new Map(evidence.guides)})
  const kept=parsed.results.filter(r=>r.verdict==='keep').map(r=>r.id.slice(-4))
  console.log(kit,check,family,'kept',kept.join(','),'missing',parsed.missing.length, 'unknown',parsed.unknown)
  result.push({kit,check,key,family,kept,parsed})
 }
}
if(result.length===8){
 const f='audit/third/verdicts.json'
 if(fs.existsSync(f))assert.deepEqual(result,JSON.parse(fs.readFileSync(f)))
 else fs.writeFileSync(f,JSON.stringify(result,null,2),{flag:'wx'})
}
