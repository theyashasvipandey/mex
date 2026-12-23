import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
process.chdir(import.meta.dirname)
const read=f=>JSON.parse(fs.readFileSync(f))
const save=(f,s)=>{if(fs.existsSync(f))assert.equal(fs.readFileSync(f,'utf8'),s);else fs.writeFileSync(f,s,{flag:'wx'})}
const {audit,data}=read('audit.json'),{out,counts,results}=read('stages.json')
const core=x=>[x.name,x.pr,x.event].join('/')
const current=x=>x.active&&!x.expired&&x.practice!=='not-followed'&&x.verdict==='held'
const n=(a,f)=>a.filter(f).length
const rowsets=[]
for(const r of audit){
 const opts=out.filter(x=>core(x)===core(r)&&r.family===x.family)
 r.held=r.base||opts.some(current)
 r.cold=r.held&&!r.byEnd
 r.deferred=r.byEnd&&!r.plus
 assert.ok(!r.plus||r.byEnd)
 assert.ok(!r.byEnd||r.held)
}
const groups=Object.values(Object.groupBy(audit,core))
assert.equal(groups.length,712)
for(const g of groups)assert.deepEqual(g.map(x=>x.family).sort(),['claude','codex'])
const table=[['grader','repository','objections','standing','trail_init','mex_early','mex_end','mex_stored','mex_filtered','mex_early_only','trail_early_only','mex_filtered_only','trail_filtered_only','mex_late_only','filtered_not_delivered','mex_items','trail_items']]
for(const family of ['claude','codex','both']){
 // Intersection of judged coverage per objection and arm. Each grader can credit a different rule.
 const keys=['base','trail','plus','byEnd','available','held']
 const rows=family==='both'?groups.map(g=>({name:g[0].name,pr:g[0].pr,event:g[0].event,...Object.fromEntries(keys.map(k=>[k,g.every(r=>r[k])]))})):audit.filter(r=>r.family===family)
 const calc=g=>[g.length,...keys.map(k=>n(g,x=>x[k])),n(g,x=>x.plus&&!x.trail),n(g,x=>x.trail&&!x.plus),n(g,x=>x.held&&!x.trail),n(g,x=>x.trail&&!x.held),n(g,x=>x.byEnd&&!x.plus),n(g,x=>x.held&&!x.byEnd)]
 for(const [name,g] of Object.entries(Object.groupBy(rows,x=>x.name))){
   const items=counts.find(x=>x.name===name)
   const v=calc(g)
   if(family!=='both'){
     const e=results.find(x=>x.family===family).detail.find(x=>x.name===name)
     assert.deepEqual(v.slice(0,7),[e.n,...keys.map(k=>e[k])])
   }
   table.push([family,name,...v,items.mex,items.trail])
 }
 const p=calc(rows)
 const ids=new Set(rows.filter(r=>r.held&&!r.trail).map(core))
 const distinct=out.filter(x=>ids.has(core(x))&&current(x)&&(family==='both'||family===x.family))
 const distribution=Object.values(Object.groupBy(distinct,r=>r.id)).map(g=>[g[0].claim.slice(0,74),new Set(g.map(core)).size]).sort((a,b)=>b[1]-a[1])
 console.log(family,p.join(' '),'unique-matched-entries',distribution.length,distribution.slice(0,2))
 for(const metric of keys.slice(2)){
   const d=Object.values(Object.groupBy(rows,x=>x.name)).map(g=>n(g,x=>x[metric])-n(g,x=>x.trail))
   console.log(metric,n(rows,r=>r[metric]&&!r.trail),n(rows,r=>!r[metric]&&r.trail),n(d,x=>x>0),n(d,x=>x<0),'net excluding Devicon',rows.filter(x=>x.name!=='dev-devicon').reduce((s,x)=>s+Number(x[metric])-Number(x.trail),0))
 }
}
save('repositories.csv',table.map(r=>r.join(',')).join('\n')+'\n')
const dated=out.filter(x=>!current(x))
assert.equal(dated.length,11)
assert.ok(dated.every(x=>x.when==='absent'))
const all=read('grades.json'),sense=read('sensitivity.json'),routes=read('route-scores.json')
const matrix=[['series','client','task','arm','repeat','strict_pass','content_pass','input_including_cache','output','added_estimate','elapsed_ms','tool_errors','read_genai_readme']]
for(const x of all){
 const s=sense.find(y=>y.tag===x.tag)
 matrix.push(['six',x.family,x.id,x.arm,1,+x.pass,+s.score.pass,x.usage,x.out,x.added,x.ms,x.errors,x.id==='genai'?+s.readme:''])
}
for(const x of routes)matrix.push(['route',x.family,x.id,x.arm,x.round,+(x.grade.pass&&x.format),+x.grade.pass,x.input,x.output,x.instructions,x.ms,x.errors,+x.direct])
assert.equal(matrix.length,61)
save('trials.csv',matrix.map(r=>r.join(',')).join('\n')+'\n')
for(const [k,g] of Object.entries(Object.groupBy(matrix.slice(1),r=>[r[0],r[1],r[3]].join('/'))))console.log(k,[5,6,7,8,9,10,11,12].map(i=>g.reduce((v,x)=>v+Number(x[i]),0)).join(' '))
for(const [label,files] of Object.entries({base:['base1','base2','base3','base4','base5'],patch:['hint4','hint5','hint6'],final:['final1']})){
 const traces=files.map(f=>read(f+'.json'))
 assert.equal(new Set(traces.map(t=>t.sha)).size,1)
 const rs=traces.flatMap(t=>t.receipts),first=rs.filter(x=>!x.repeat)
 const a=first.map(x=>x.trace['record-surface-hint']).filter(Number.isFinite).sort((a,b)=>a-b)
 console.log(label,first.length,n(first,x=>x.ok),rs.length-first.length,n(rs,x=>x.repeat&&x.ok),a.length,a[Math.ceil(a.length*0.95)-1],a.at(-1))
 if(label==='final'){
   const sum=createHash('sha256').update(fs.readFileSync('final.exe')).digest('hex')
   assert.equal(traces[0].sha,sum)
   assert.equal(read('docfinal.json').exe,sum)
   assert.equal(read('a1otel/package-last.json').hook,sum)
   console.log('final SHA',sum)
 }
}
