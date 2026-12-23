import {PinnedTree} from "../../join/src/learn-deeper/git"
import {readPackageNotices} from "../../join/src/learn-deeper/package-notices"
import {execFileSync} from "node:child_process"
import {createHash} from "node:crypto"
import {readFileSync,existsSync} from 'node:fs'
import assert from 'node:assert/strict'
const root="../dev/repos/otel-python-contrib",after="a341399765f8781ba5293f9ce4a24d77845c8c87"
const git=(...args)=>execFileSync('git',['-C',root,...args],{encoding:'utf8'}).trim()
const [before,stamp]=git("show","-s","--format=%P %cI",after).split(' ')
const cutoff=new Date(stamp).getTime(), origin={host:'github.com',slug:'open-telemetry/opentelemetry-python-contrib'}
const hash=raw=>createHash('sha1').update("blob "+Buffer.byteLength(raw)+"\0").update(raw).digest("hex")
const prior=await PinnedTree.open(root,before),current=await PinnedTree.open(root,after)
assert.ok(prior&&current)
const changed=git('diff-tree','-r','--no-commit-id','--name-only',after).split('\n')
assert.equal(changed.length,9)
const rows=git('ls-tree','-r',before,'--',...changed).split('\n')
const overlay=new Map()
for(const row of rows){
 const [meta,path]=row.split('\t'),sha=meta.split(" ")[2]
 const raw=await current.read(path)
 assert.ok(raw)
 const lines=raw.split('\n')
 // Recover an unchanged prefix and suffix only if the exact Git object id matches the parent.
 const candidates=['']
 for(let i=0;i<Math.min(15,lines.length);i++)for(let j=i+1;j<=Math.min(20,lines.length);j++)candidates.push([...lines.slice(0,i),...lines.slice(j)].join('\n'))
 if(existsSync('../audit/decision2/'+sha+'.json'))candidates.push(JSON.parse(readFileSync('../audit/decision2/'+sha+'.json','utf8')).content)
 const value=candidates.find(x=>hash(x)===sha)
 if(value===undefined){console.log('missing',sha,path);continue}
 overlay.set(path,value)
 console.log('verified',sha,path,value.length)
}
const plan=ms=>({origin,until:new Date(ms).toISOString()})
const run=async(tree,date)=>{
 const result=await readPackageNotices(tree,plan(date))
 console.log(tree.head,plan(date).until,'complete',result.complete,'count',result.proposals.length)
 return result
}
const early=await run(current,cutoff-1),at=await run(current,cutoff)
assert.equal(early.proposals.length,0)
assert.equal(early.complete,false)
assert.equal(at.complete,true)
assert.equal(at.proposals.length,8)
assert.equal(overlay.size,9)
const oldMany=prior.readMany.bind(prior)
prior.readMany=async paths=>{
 const rest=paths.filter(path=>!overlay.has(path))
 const bodies=await oldMany(rest)
 let j=0
 return paths.map(path=>overlay.has(path)?overlay.get(path):bodies[j++])
}
const previous=await run(prior,cutoff-1)
assert.equal(previous.complete,true)
assert.equal(previous.proposals.length,0)
