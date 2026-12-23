import fs from 'node:fs'
import assert from 'node:assert/strict'
process.chdir(import.meta.dirname)
const raw=f=>JSON.parse(fs.readFileSync(f))
const {audit}=raw('audit.json'),{out}=raw('stages.json')
const key=x=>[x.name,x.pr,x.event].join('/')
const current=x=>x.active&&!x.expired&&x.practice!=='not-followed'&&x.verdict==='held'
const result=[]
for(const [k,g] of Object.entries(Object.groupBy(audit,key))){
 assert.deepEqual(g.map(x=>x.family).sort(),['claude','codex'])
 const options=out.filter(x=>key(x)===k&&current(x))
 const shared=Object.values(Object.groupBy(options,x=>x.id)).filter(a=>new Set(a.map(x=>x.family)).size===2)
 result.push({key:k,common:g.some(r=>r.base),trail:g.every(r=>r.trail),anyTrail:g.some(r=>r.trail),both:g.every(r=>r.plus),neither:!g.some(r=>r.plus),anyHeld:options.length>0,entries:shared.map(a=>({id:a[0].id,when:a.map(x=>x.when),claim:a[0].claim,ref:a[0].ref}))})
}
for(const [name,test] of [['all',()=>true],['outside',x=>!x.key.startsWith('dev-devicon/')]]){
 const rows=result.filter(x=>test(x)&&!x.common),count=f=>rows.filter(f).length
 const only=x=>!x.anyTrail&&x.entries.length>0
 const when=w=>x=>only(x)&&x.entries.some(a=>a.when.every(t=>w.includes(t)))
 const stats={n:rows.length,bothEarlyVsNeither:count(x=>x.both&&!x.anyTrail),neitherEarlyVsBoth:count(x=>x.neither&&x.trail),sameRuleVsNeither:count(only),noHeldVsBoth:count(x=>!x.anyHeld&&x.trail),sameEarly:count(when(['early'])),sameByEnd:count(when(['early','late']))}
 console.log(name,stats)
}
const f='consensus.json',s=JSON.stringify(result,null,2)
if(fs.existsSync(f))assert.equal(fs.readFileSync(f,'utf8'),s);else fs.writeFileSync(f,s,{flag:'wx'})
