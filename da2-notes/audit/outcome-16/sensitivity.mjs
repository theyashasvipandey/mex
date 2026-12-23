// Independent diagnostics only. Frozen results and inputs are read-only here.
import assert from 'node:assert/strict'
import path from 'node:path'
import fs from 'node:fs'
import {spawnSync} from 'node:child_process'
import {grade,git,load,save,digest,sha,dir} from './grade.mjs'
process.chdir(dir)
const tasks=load('cases.json'),head=tasks.find(q=>q.id==='hono-head-5651')
const source=git(head,['show',head.parent+':src/hono-base.ts'])
assert(source.includes("if (method === 'HEAD')")&&source.includes("new Response(null, await this.#dispatch(request, executionCtx, env, 'GET'))"))
const cli=path.resolve('../../join/node_modules/vitest/vitest.mjs')
const help=spawnSync(process.execPath,[cli,'run','--help'],{windowsHide:true,encoding:'utf8'})
assert(help.status===0&&help.stdout.includes('--environment <name>'))
const seen=new Map()
const all=[]
for(const tag of ['base','post','ref']){
 const plan=load('models/'+tag+'-final.json')
 const frozen=load('models/'+tag+'-final-scores.json')
 for(const en of plan.entries){
  const {client,arm,cid,key,req}=en
  const q=tasks.find(t=>t.id===cid)
  const rec=load('models/runs/'+req.id+'/receipt.json')
  const response=JSON.parse(rec.response.trim().replace(/^```(?:json)?\s*/,'').replace(/\s*```$/,''))
  const row=response.find(x=>x.key===key)
  assert.equal(typeof row.code,'string')
  const base=frozen.find(t=>t.client===client&&t.arm===arm&&t.cid===cid)
  const grade0=grade(q,row.code)
  assert.deepEqual(grade0.checks,base.checks)
  const checks=[...base.checks]
  let command=null
  if(q.kind==='manifest'&&base.syntax){
    const p=JSON.parse(git(q,['show',q.parent+':'+q.f]).replace(q.before,()=>row.code))
    command=p.scripts.test
    if(command==='vitest run --environment jsdom'&&p.devDependencies.jsdom)checks[1]=true
  }
  const acceptRunner=checks.every(Boolean)
  if(q===head){
    // Retain the two observable work counters. Hono's outer HEAD dispatch
    // creates the final null body even when the inner handler retained it.
    const alt={...q,test:q.test.replace('head.body===null && head.pipes===0 && head.streams===0','head.pipes===0 && head.streams===0')}
    assert.notEqual(alt.test,q.test)
    const test=grade(alt,row.code)
    assert(test.syntax)
    checks[1]=test.checks[1]
    assert.deepEqual(checks,test.checks)
  }
  const card=JSON.parse(req.input).tasks.find(t=>t.key===key)
  const nonempty=card.lookups.filter(w=>w&&!w.startsWith('No matches')&&!w.startsWith('Unavailable'))
  all.push({cid,arm,client,request:req.id,base:base.ok,acceptRunner,outerHeadAndRunner:checks.every(Boolean),checks,command,initial:plan.first.find(x=>x.client===client&&x.arm===arm&&x.cid===cid).ok,queries:card.lookups.length,returned:nonempty.length,adviceBytes:Buffer.byteLength(JSON.stringify(card.advisory))-2,adviceCount:card.advisory.length})
 }
}
const arms={}
for(const name of new Set(all.map(t=>t.arm))){
 const cases=all.filter(t=>t.arm===name)
 const vals=Object.fromEntries(['initial','base','acceptRunner','outerHeadAndRunner','queries','returned','adviceBytes','adviceCount'].map(k=>[k,cases.reduce((n,t)=>n+Number(t[k]),0)]))
 assert.equal(cases.length,14)
 arms[name]=vals
 console.log(name,JSON.stringify(vals))
}
save('sensitivity.json',{dispatcher:sha(source),vitestCli:digest(cli),arms,all})
