import fs from 'node:fs'
import assert from 'node:assert/strict'
process.chdir(import.meta.dirname)
const read=f=>JSON.parse(fs.readFileSync(f))
const out={}
for(const id of ['catalog','framework','codes','endpoint']){
 const {kit,task,pin,first}=read(id+'.json')
 const folder='../../dev/kit/key/outt/'+kit+'-trail'
 const raw=read(folder+'.raw.json').structured_output.findings,old=read(folder+'.json')
 const items=read('../../dev/kit/score/items-'+kit+'.json').items
 const notes=old.map(x=>{
  const r=raw.find(r=>r.headline+'. '+r.why+' For the agent: '+r.for_agent===x.text)
  assert.ok(r)
  return {id:x.id,title:r.headline,why:r.why,kind:r.kind,forAgent:r.for_agent,evidence:x.evidence}
 })
 const standing=items.filter(i=>['defaults','base'].includes(i.arm))
 assert.ok(standing.every(x=>x.route==='always'))
 out[id]={kit,pin,task,first,notes,base:standing.map(x=>x.text).join('\n'),old:items.filter(x=>x.arm==='trail').map(x=>x.text).join('\n')}
 assert.equal(notes.length,8)
}
if(fs.existsSync('input.json'))assert.deepEqual(read('input.json'),out)
else fs.writeFileSync('input.json',JSON.stringify(out,null,2),{flag:'wx'})
for(const f of ['runner.mjs','service.mjs'])if(!fs.existsSync(f))fs.copyFileSync('../decision1/'+f,f,fs.constants.COPYFILE_EXCL)
