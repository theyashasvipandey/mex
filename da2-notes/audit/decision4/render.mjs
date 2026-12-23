import {findNotes,standingDirective,notesForPrompt,learningBody} from '../decision3/published.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
process.chdir(import.meta.dirname)
const read=f=>JSON.parse(fs.readFileSync(f))
const out={}
for(const [id,t] of Object.entries(read('input.json'))){
 const notes=t.notes.map((x,j)=>{
   const ids=[...new Set(x.evidence.map(e=>e.source.match(/#(\d+)/)?.[1]).filter(Boolean))]
   const body=learningBody(x,ids.length?'_From PR'+(ids.length>1?'s':'')+' '+ids.map(n=>'#'+n).join(', ')+' here._':"_From this repo's docs._")
   const slug=x.title.toLowerCase().replace(/[^a-z0-9 -]/g,'').split(/[ -]+/).filter(Boolean).slice(0,6).join('-')
   return {title:x.title,date:t.set==='dev'?'2026-05-23':'2026-06-11',path:'.trail/learnings/'+slug+'-'+j+'.md',body,author:'',standing:true,touches:[],scope:'repo',id:x.id,status:'active'}
 })
 const hits=findNotes(notes,t.task)
 const startup=standingDirective(notes)
 const prompt=notesForPrompt({notes:hits},{})??''
 const actual=startup.trim().split('\n').slice(1).map(s=>s.trim())
 const previous=t.old.trim().split('\n').map(s=>s.trim())
 const different=actual.filter((x,i)=>x!==previous[i])
 const files=Object.fromEntries(notes.map(n=>[n.path,'# '+n.title+'\n\n'+n.body]))
 out[id]={prefix:[startup,prompt].filter(Boolean).join('\n'),additional:files,hits:hits.map(x=>x.note.id),different}
 console.log(id,notes.length,different.length,out[id].hits)
}
if(fs.existsSync('release.json'))assert.deepEqual(read('release.json'),out)
else fs.writeFileSync('release.json',JSON.stringify(out,null,2),{flag:'wx'})
