import fs from 'node:fs'
import assert from 'node:assert/strict'
import {materialize} from '../decision1/blind.mjs'
import {sha} from './runner.mjs'
process.chdir(import.meta.dirname)
const read=f=>JSON.parse(fs.readFileSync(f)),{plan}=read('test-plan.json')
const remaining=[],out={}
for(const p of plan){
 const f='sessions/'+p.key+'/receipt.json'
 if(!fs.existsSync(f)){remaining.push(p.key);continue}
 const r=read(f),d=read(p.fixture)
 const literal=materialize(d,r),cut=r.response.indexOf('{')
 const row=literal.invalid==='json'&&cut>0&&!r.response.slice(0,cut).includes('}')?materialize(d,{...r,response:r.response.slice(cut)}):literal
 const before=d.files[d.first],after=row.files[d.first]
 const edits=row.answer?.edits??[]
 const method=after.match(/^    public function testDelegatesWithoutUriVariables\(\).*?^    \}/ms)?.[0]??''
 const split=p.id.startsWith('doubles')
 const body=(split?method:after.split('\n').filter(l=>/real-e2e.yml|sdk-tests.yml|kubernetes-nightly-build\.yml/.test(l)).join('\n'))||JSON.stringify(edits)
 const key=sha(p.key).slice(0,6)
 const other=Object.keys(d.files).filter(f=>f!==d.first&&d.files[f]!==row.files[f])
 const scope=split?Boolean(method)&&after.replace(method,'').replace(/\n+/g,'\n')===before.replace(/\n+/g,'\n'):null
 out[key]={body,other,scope,invalid:row.invalid,id:p.id,reason:row.answer?.reason}
}
const mode=process.argv[2]??'all'
for(let [k,q] of Object.entries(out).sort())if(q.id.startsWith(mode)||mode==='all'){
 console.log(k,q.id,q.scope,q.invalid??'',q.other.join(' '),q.body.replace(/\$([a-zA-Z])\w*/g,'$$$1').replace(/\s+/g,' '))
}
if(mode==='why')for(let [k,q] of Object.entries(out).sort())console.log(k,q.id,q.reason)
if(!remaining.length)fs.writeFileSync('applied.json',JSON.stringify(out,null,2))
console.log(Object.keys(out).length,'present',remaining.length,'absent')
