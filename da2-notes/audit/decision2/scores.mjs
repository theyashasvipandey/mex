import {materialize} from '../decision1/blind.mjs'
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {join} from 'node:path'
import assert from 'node:assert/strict'
const dir=process.argv[2],source=join(import.meta.dirname,'../decision1/otel')
const read=p=>JSON.parse(readFileSync(p))
const scores=[]
for(const [name,v] of read(join(dir,'plan.json')).schedule){
 const p=join(dir,name+'-'+v+'.json')
 if(!existsSync(p))continue
 const r=read(p),data=read(join(source,name+'.json'))
 const row=materialize(data,{response:r.result,events:r.reads.map(path=>({range:[path]}))})
 const out=join(dir,r.key+'-material.json')
 if(!existsSync(out))writeFileSync(out,JSON.stringify(row),{flag:'wx'})
 else assert.deepEqual(read(out),row)
 const grade=row.invalid?{invalid:row.invalid}:JSON.parse(execFileSync('python',['-B',join(source,'score.py'),out],{encoding:'utf8'}))
 const rowScore={key:r.key,grade,denials:r.denials,reads:r.reads.length,first:r.reads[0]===data.first,direct:r.reads.some(x=>x.endsWith('README.rst')),messages:r.events.filter(e=>e.out.includes('Package guidance')).length,action:row.answer?.action}
 scores.push(rowScore)
 console.log(JSON.stringify(rowScore).slice(0,500))
}
if(scores.length===4){const p=join(dir,'scores.json');if(existsSync(p))assert.deepEqual(read(p),scores);else writeFileSync(p,JSON.stringify(scores,null,2),{flag:'wx'})}
