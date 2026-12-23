import fs from 'node:fs'
import assert from 'node:assert/strict'
import {findNotes,checkLocally,standingDirective,notesOnTouch,notesForPrompt,learningBody} from './published.mjs'
const read=f=>JSON.parse(fs.readFileSync(f))
const outputs={}
for(const [id,t] of Object.entries(read('input.json'))){
 const notes=t.notes.map((x,j)=>{
   const prs=[...new Set(x.evidence.map(e=>e.source.match(/#(\d+)/)?.[1]).filter(Boolean))]
   const body=learningBody(x,prs.length?'_From PR'+(prs.length>1?'s':'')+' '+prs.map(s=>'#'+s).join(', ')+' here._':"_From this repo's docs._")
   const slug=x.title.toLowerCase().replace(/[^a-z0-9 -]/g,'').split(/[ -]+/).filter(Boolean).slice(0,6).join('-')
   return {title:x.title,date:'2026-05-23',path:'.trail/learnings/'+slug+'-'+j+'.md',body,author:'',standing:true,touches:[],scope:'repo',id:x.id,status:'active'}
 })
 const startup=standingDirective(notes)
 const hits=findNotes(notes,t.task)
 const session={}
 const prompt=notesForPrompt({notes:hits},session)??''
 const tested=notesOnTouch(notes.map(x=>({...x,touches:[t.first]})),{file:t.first},{})
 assert.equal(tested,null)
 const original=t.old.trim().split('\n').map(s=>s.trim())
 const actual=startup.trim().split('\n').slice(1).map(s=>s.trim())
 const different=actual.filter((x,i)=>x!==original[i])
 const files=Object.fromEntries(notes.map(n=>[n.path,'# '+n.title+'\n\n'+n.body]))
 outputs[id]={startup,prompt,files,notes,different,ids:hits.map(x=>x.note.id)}
 console.log(id,actual.length,different.length,hits.map(x=>x.note.id),prompt.length,JSON.stringify(different.slice(0,1)))
}
if(fs.existsSync('reach.json'))assert.deepEqual(read('reach.json'),outputs)
else fs.writeFileSync('reach.json',JSON.stringify(outputs,null,2),{flag:'wx'})
