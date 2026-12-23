import fs from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
process.chdir(import.meta.dirname)
const sha=b=>createHash('sha256').update(b).digest('hex'),read=f=>JSON.parse(fs.readFileSync(f))
function write(f,x){
 if(fs.existsSync(f))assert.equal(fs.readFileSync(f,'utf8'),x)
 else fs.writeFileSync(f,x,{flag:'wx'})
}
const {rows,pins,details}=read('audit.json')
const key=x=>[x.name,x.pr,x.event].join('/')
const sql=new Set(details.filter(x=>x.arm==='trail'&&x.hash.startsWith('786e06f1974e5b6be7da')).map(key))
assert.equal(sql.size,7)
assert.equal(pins.length,6)
const history={}
for(const family of ['claude','codex']){
 const scored=rows.filter(x=>x.family===family)
 assert.equal(scored.length,712)
 const counts=s=>[s.filter(x=>x.mexEarly).length,s.filter(x=>x.trail).length,s.filter(x=>x.trail||sql.has(key(x))).length]
 history[family]={all:counts(scored),outside:counts(scored.filter(x=>x.name!=='dev-devicon'))}
}
const old=read('../next1/consensus.json').filter(x=>!x.common)
const examples=[]
for(const outside of [false,true])for(const sensitivity of [false,true]){
 const g=old.filter(x=>!outside||!x.key.startsWith('dev-devicon/'))
 const add=x=>sensitivity&&sql.has(x.key)
 const stored=g.filter(x=>!(add(x)||x.anyTrail)&&x.entries.length)
 const early=stored.filter(x=>x.entries.some(e=>e.when.every(w=>w==='early')))
 const late=stored.filter(x=>x.entries.some(e=>e.when.every(w=>['early','late'].includes(w))))
 const reverse=g.filter(x=>!x.anyHeld&&(x.trail||add(x)))
 history[(outside?'outside':'all')+(sensitivity?'Sensitivity':'Frozen')]={n:g.length,stored:stored.length,byEnd:late.length,early:early.length,reverse:reverse.length,reverseEarly:g.filter(x=>x.neither&&(x.trail||add(x))).length}
 if(outside&&sensitivity)for(const [label,list] of [['mex',stored],['trail',reverse]])for(const x of list)examples.push({arm:label,key:x.key,early:early.includes(x),entries:x.entries})
}
console.log(history,examples.map(x=>[x.arm,x.key,x.early]))
const all=[],flags=[],totals={}
for(const [group,protocol,scores] of [['edit','plan.json','scores.json'],['owner','owner-plan.json','owner-scores.json'],['extra','extension.json','extension-scores.json']]){
 const {plan}=read(protocol)
 const grades=read(scores)
 assert.equal(grades.length,plan.length)
 for(const p of plan){
    const r=read('sessions/'+p.key+'/receipt.json')
    assert.deepEqual(read('sessions/'+p.key+'/plan.json'),p)
    assert.equal(r.exit,0)
    assert.ok(r.response&&r.usage)
    const mark=grades.find(x=>x.key===p.key||x.tag===sha('study'+p.key).slice(0,15))
    const u=r.usage
    const a=JSON.parse(r.response.slice(r.response.indexOf('{')))
    const errors=r.events.filter(x=>x.error)
    const direct=mark.direct??''
    const row={group,id:p.id??p.stage,client:p.family,arm:p.arm,key:p.key,tag:mark.tag??'',pass:mark.grade?.pass_all??mark.pass,action:a.action,format:mark.format,direct,added:p.added,input:u.input_tokens+(u.cache_creation_input_tokens??0)+(u.cache_read_input_tokens??0),output:u.output_tokens,ms:r.ms,calls:r.events.length,errors:errors.length,clientWarning:!!r.reported}
    if(errors.length||r.reported)flags.push({key:p.key,clientMessage:r.reported?.slice(0,28),errors:errors.map(e=>e.error)})
    all.push(row)
 }
}
assert.equal(new Set(all.map(x=>x.key)).size,52)
const csv=[Object.keys(all[0]),...all.map(x=>Object.values(x))]
write('trials.csv',csv.map(r=>r.join(',')).join('\n')+'\n')
for(const [k,v] of Object.entries(Object.groupBy(all,x=>[x.group,x.client,x.arm].join('/')))){
 const sum=f=>v.reduce((s,x)=>s+Number(x[f]),0)
 totals[k]=Object.fromEntries([['n',v.length],...['pass','direct','format','added','input','output','ms','calls','errors','clientWarning'].map(f=>[f,sum(f)])])
}
const events={}
for(const k of ['state','after','final']){
 const {receipts}=read(k+'/events.json')
 assert.equal(receipts.length,80)
 events[k]=Object.fromEntries(Object.entries(Object.groupBy(receipts,x=>x.stage)).map(([s,g])=>[s,g.filter(x=>x.shown).length]))
}
const checks={}
for(const [mode,c] of Object.entries(Object.groupBy(read('check.json'),x=>x.mode))){
 const all=c.flatMap(x=>x.findings)
 checks[mode]={positive:c.filter(x=>x.findings.length).length,verdicts:Object.fromEntries(Object.entries(Object.groupBy(all,x=>x.verdict)).map(([k,g])=>[k,g.length]))}
}
console.table(totals)
console.log(events,checks)
write('analysis.json',JSON.stringify({history,examples,totals,events,checks,flags},null,2))
