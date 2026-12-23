import {standingDirective,learningBody,checkLocally,findNotes,notesForPrompt} from './published.mjs'
import {markStale} from './package/dist/notes/stale.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import path from 'node:path'
process.chdir(import.meta.dirname)
const read=f=>JSON.parse(fs.readFileSync(f))
const data=read('state/events.json'),seed=read('state/seed.json')
const kept=seed.kept,raw=seed.findings
const summaries=[]
for(const stage of ['initial','cosmetic','reversal','missing','restored']){
 const root=path.resolve('state',stage)
 const notes=kept.map(t=>{
   const x=raw.find(x=>x.headline+'. '+x.why+' For the agent: '+x.for_agent===t.text)
   assert.ok(x)
   return {id:t.id,body:learningBody({...x,forAgent:x.for_agent},''),path:'.trail/learnings/'+t.id+'.md',title:x.headline,date:'2026-05-23',author:'',scope:'repo',standing:true,touches:t.id==='T1'?data.rows.flatMap(x=>[x.readme,x.manifest,x.code]):[]}
 })
 assert.ok(notes[0].title.startsWith('GenAI instrumentation'))
 const before=standingDirective(notes)
 markStale(notes,root)
 const after=standingDirective(notes),hit=after.includes(notes[0].title),warn=!!notes[0].stale?.length
 const input='Resolve a GenAI output tokens mismatch between the histogram and span.'
 const hits=findNotes(notes,input)
 const reply=notesForPrompt({notes:hits},{})
 const group=data.receipts.filter(x=>x.stage===stage)
 assert.equal(group.length,16)
 const m=group.filter(x=>x.shown).length
 const touched=data.rows.length
 summaries.push({stage,m,touched,hit,warn,flags:notes[0].stale??[],same:before===after,after,reply})
 console.log(stage,m,hit,warn,before===after,hits.map(x=>x.note.id).join(','))
}
const f='state/compare.json'
if(fs.existsSync(f))assert.deepEqual(read(f),JSON.parse(JSON.stringify(summaries)))
else fs.writeFileSync(f,JSON.stringify(summaries,null,2),{flag:'wx'})
