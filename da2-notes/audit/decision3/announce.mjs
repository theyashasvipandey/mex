import {findNotes,standingDirective,notesForPrompt,learningBody} from './published.mjs'
import {markStale} from './package/dist/notes/stale.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import path from 'node:path'
const read=f=>JSON.parse(fs.readFileSync(f))
const data=read('state/events.json'),seed=read('state/seed.json')
const out={}
for(const stage of ['initial','reversal','cosmetic']){
 const notes=seed.kept.map(t=>{
   const x=seed.findings.find(x=>x.headline+'. '+x.why+' For the agent: '+x.for_agent===t.text)
   assert.ok(x)
   const prs=[...new Set(t.evidence.map(e=>e.source.match(/#(\d+)/)?.[1]).filter(Boolean))]
   const body=learningBody({...x,forAgent:x.for_agent},prs.length?'_From PR'+(prs.length>1?'s':'')+' '+prs.map(s=>'#'+s).join(', ')+' here._':"_From this repo's docs._")
   return {id:t.id,body,path:'.trail/learnings/'+t.id+'.md',title:x.headline,date:'2026-05-23',author:'',scope:'repo',standing:true,touches:t.id==='T1'?data.rows.flatMap(x=>[x.readme,x.manifest,x.code]):[]}
 })
 markStale(notes,path.resolve('state',stage))
 const startup=standingDirective(notes)
 const hits=findNotes(notes,read('otel-input.json').task)
 const prompt=notesForPrompt({notes:hits},{})??''
 const files=Object.fromEntries(notes.map(n=>[n.path,'# '+n.title+'\n\n'+n.body]))
 out[stage]={startup,prompt,files,matches:hits.map(x=>x.note.id)}
 console.log(stage,startup.length,prompt.length,out[stage].matches)
}
assert.deepEqual(out.initial,out.reversal)
assert.deepEqual(out.initial,out.cosmetic)
const f='notice.json'
if(fs.existsSync(f))assert.deepEqual(read(f),out)
else fs.writeFileSync(f,JSON.stringify(out,null,2),{flag:'wx'})
