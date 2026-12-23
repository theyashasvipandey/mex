import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
process.chdir(import.meta.dirname)
const read=f=>JSON.parse(fs.readFileSync(f)),hash=f=>createHash('sha256').update(fs.readFileSync(f)).digest('hex')
const out={}
for(const [id,t] of Object.entries(read('input.json'))){
 const dir='a1'+t.kit+'/',r=read(dir+'result.json')
 assert.equal(r.hook,hash('../decision3/upgrade.exe'))
 assert.equal(r.pin,t.pin)
 const x=r.results.find(q=>q.id===id)
 assert.ok(x.exactFile&&x.calls.length===5)
 const d=read(id+'.json')
 const [start,end]=d.firstRange
 const text=d.files[d.first].split('\n').slice(start-1,end).join('\n')+'\n'
 assert.equal(createHash('sha256').update(text).digest('hex'),x.content)
 for(const c of x.calls)assert.ok(c.rc===0&&!c.error&&!c.malformed&&!c.denied&&!c.blocked&&!c.stderr)
 const t2=read('release.json')[id]
 assert.equal(t2.different.length,0)
 const join=arr=>arr.map(e=>e.text).filter(Boolean).join('\n')
 out[id]={base:{},check:{extra:'Before deciding, check current project guidance and nearby examples for constraints on the proposed changes.'},mex:{prefix:join(x.calls.slice(0,2)),extra:join(x.calls.slice(2))},trail:{prefix:t2.prefix,additional:t2.additional}}
 console.log(id,out[id].mex.extra.slice(0,200))
}
if(fs.existsSync('test-context.json'))assert.deepEqual(read('test-context.json'),out)
else fs.writeFileSync('test-context.json',JSON.stringify(out,null,2),{flag:'wx'})
