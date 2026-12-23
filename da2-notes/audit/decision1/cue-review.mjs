import {openCues} from './cue.mjs'
import {read} from './batch.mjs'
import {tagFor} from './blind.mjs'
const m=openCues()
for(const tag of Object.values(m.schedule).flat().map(tagFor).sort()){
 const s=read('blind/'+tag+'.result.json')
 const q=read('blind/'+tag+'.json')
 const flags=Object.entries(s.result.checks).filter(([k,v])=>!v).map(([k])=>k).join(',')
 const message=(q.answer?.reason??q.raw??'').replace(/\s+/gu,' ')
 console.log(tag.slice(0,5),s.id,s.result.pass,s.result.invalid??s.result.error??flags,s.result.completed_cases??'')
 if(s.id==='genai'||!s.result.pass)console.log(message.slice(0,570),message.match(/.{0,90}opentelemetry-python-genai.{0,100}/iu)?.[0]??'')
}
