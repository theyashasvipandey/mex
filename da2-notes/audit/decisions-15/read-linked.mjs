import {load,write,sha,verify,answer} from './collect.mjs'
import {names,lib,prepare,receipt} from './common.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const available=fs.existsSync('linked-scores.json')
const details=available?load('linked-scores.json').details:[]
const {gate,...rest}=await lib()
let saved=[],proposals=[]
for(const name of ['novu']){
 if(!fs.existsSync('linked-filter'+'.sha'))continue
 const plan=verify('linked-filter'),index=load('linked-ids.json')
 const trials=load('linked-trial.json')
 const heads={}
 for(const t of trials.filter(x=>x.arm!=='local')){
  const pos=index.filter(x=>x.arm===t.arm)
  let labels=[],ready=true
  for(const row of pos){
    if(row.alias){labels=heads[row.alias];ready=!!labels;break}
    const p=plan.find(x=>x.id===row.id)
    if(!fs.existsSync('runs/'+p.id+'/receipt.json')){ready=false;break}
    const batch=row.ids.map(id=>t.out.find(x=>x.gate.id===id).gate)
    let evidence={...row,defaults:[],named:new Map(),namedInstructionCitations:true}
    const r0=receipt(p)
    for(const result of answer(r0).verdicts){
     const path=result.duplicateOf
     if(!path||!path.includes(':'))continue
     const [fn,at]=path.split(':')
     const lines=(row.instructions.find(x=>x.path===fn)||{}).lines??[]
     if(!lines.some(x=>x.line===Number(at))){
      console.log('not in header',p.id,path,result.rule)
     }
    }
    const r=gate.parseGate(receipt(p).response,batch,evidence,false)
    labels.push(...batch.map(g=>({id:g.id,verdict:r.results.find(y=>y.id===g.id)?.verdict??'missing'})))
  }
  if(!ready)continue
  heads[t.arm]=labels
  const rows=t.out.map(x=>({name,arm:t.arm,key:x.key,id:x.gate.id,choice:x.choice,verdict:labels.find(z=>z.id===x.gate.id).verdict,
    good:details.find(y=>x.key===y.key&&t.arm===y.arm)?.good}))
  for(const r of rows.filter(x=>x.choice)){
   const x=t.out.find(z=>z.gate.id===r.id)
   console.log('trial',r.arm,x.sources[0].pr,r.verdict,r.good,x.action)
   if(r.arm==='linked'&&r.verdict==='keep'&&x.status==='active')proposals.push(x.routed)
  }
  const kept=rows.filter(x=>x.verdict==='keep')
  console.log(name,t.arm,kept.length,available?kept.filter(x=>x.good).length:'?',rows.filter(x=>x.verdict==='missing').length)
  saved.push(...rows)
 }
}
if(process.argv[2]==='save'){
 assert.ok(available&&saved.length===details.filter(x=>x.arm!=='local').length)
 write('linked-gated.json',saved)
}
if(process.argv[2]==='export'){
 assert.ok(saved.some(x=>x.arm==='linked'))
 write('linked-proposals.json',proposals)
}
