import './validate.mjs'
import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const paths=execFileSync('git',['-C','novu','ls-files','-z'],{encoding:'utf8',maxBuffer:8<<20}).split('\0').filter(Boolean)
const writers={}
for(const rev of ['beta','candidate'])writers[rev]=await import('./'+rev+'/src/learn-deeper/norm-writer.ts')
const results=[]
for(const rev of ['beta','candidate']){
 const {sourceDigest}=await import('./'+rev+'/src/learn-deeper/source.ts')
 const input=JSON.parse(fs.readFileSync(rev+'-novu-claude-code/interrupted.json','utf8'))
 const prior=input.prior.map(x=>({id:x.entryId,claim:x.claim,refused:false})),w=writers[rev],cand=new Map(input.cands.map(x=>[x.id,x]))
 const packs=w.packObservations(input.obs,prior,false,rev==='candidate')
 console.log(rev,input.version,prior.length,input.obs.length,packs.map(x=>x.length))
 for(const [num,r] of Object.entries(input.reply)){
    let batch=packs[num]
    const prompt=w.normPrompt(batch,prior,false,rev==='candidate')
    let exact=sourceDigest(prompt)===r.promptHash
    console.log(num,'exact',exact,r.tokens)
    if(!exact)continue
    const vals={}
    for(const [ver,engine] of Object.entries(writers)){
      let x=engine.parseNorms(r.text,batch,prior,cand,paths,false,ver==='candidate',ver==='candidate')
      vals[ver]={drafts:x.drafts.map(d=>d.entry.claim),drops:x.drops}
      console.log(ver,x.drafts.length,x.drops)
    }
    results.push({rev,num,exact,...vals})
 }
}
if(results.length)fs.writeFileSync('parser-replay.json',JSON.stringify(results,null,2))
