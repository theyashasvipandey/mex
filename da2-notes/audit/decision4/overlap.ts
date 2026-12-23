import fs from 'node:fs'
import assert from 'node:assert/strict'
import {globToRegExp} from '../../join/src/file-index/glob.ts'
const read=name=>JSON.parse(fs.readFileSync(new URL(name+'.json',import.meta.url),'utf8'))
const titles=read('titles'),paths=read('paths'),a=read('hits-before').all,b=read('hits-'+process.env.RUNLABEL).all
const c=Object.create(null)
const out=[]
for(const x of a){
 const kept=b.some(t=>t.name===x.name&&t.hash===x.hash&&t.id===x.id)
 const entry=titles[x.name].entries.find(t=>t.mex.id===x.id).mex
 const scope=entry.scope
 const touched=paths[x.hash].files
 const files=touched.filter(f=>scope.some(glob=>globToRegExp(glob).test(f)))
 const kind=scope.some(s=>s==='**'||s==='**/*')?'general':!touched.length?'none':files.length?'inside':'outside'
 const label=(kept?'keep':'drop')+' '+kind
 c[label]=(c[label]??0)+1
 if(!kept&&kind==='inside')console.log(x.hash.slice(0,6),x.claim.slice(0,88),files[0])
 out.push({...x,scope,kind,kept,files})
}
console.log(c)
assert.equal(out.filter(x=>x.kept).length,b.length)
const f=new URL('overlap-'+process.env.RUNLABEL+'.json',import.meta.url)
if(fs.existsSync(f))assert.deepEqual(JSON.parse(fs.readFileSync(f,'utf8')),out)
else fs.writeFileSync(f,JSON.stringify(out,null,2),{flag:'wx'})
