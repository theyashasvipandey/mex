import {readFileSync as raw} from 'node:fs'
import {execFileSync} from 'node:child_process'
const g=(...args)=>execFileSync('git',['-C','../scratch/nr/git/v5-sqlfluff.git',...args],{encoding:'utf8',env:{...process.env,GIT_NO_LAZY_FETCH:'1',GIT_TERMINAL_PROMPT:'0'}})
const data=JSON.parse(raw('../audit/next1/stages.json')).out.filter(x=>x.claim.startsWith('Many files in'))
const terms=x=>new Set((x.match(/[A-Za-z_][A-Za-z0-9_]{2,}/gu)??[]).map(y=>y.toLowerCase()))
for(const a of Object.values(Object.groupBy(data,x=>x.pr))){
 const {base,pr,reads}=a[0]
 const paths=new Set(g('ls-tree','-r','--name-only',base,'--','docs/source','docsv').split('\n'))
 const matches=[]
 for(const f of reads){
 const m=f.match(/^(docsv|docs\/source)\/(.+)\.(md|rst)$/)
 if(!m)continue
 for(const ext of ['md','rst']){
 const p=(m[1]==='docsv'?'docs/source/':'docsv/')+m[2]+'.'+ext
 if(!paths.has(p))continue
 const x=g('show',base+':'+f),y=g('show',base+':'+p)
 const X=terms(x),Y=terms(y)
 const sim=X.intersection(Y).size/X.union(Y).size
 matches.push([f,p,+sim.toFixed(2),x.length,y.length,reads.includes(p)])
 }}
 console.log(pr,reads.length,matches.length,JSON.stringify(matches.slice(0,3)))
}
