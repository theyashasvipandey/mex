import {verify,sha,read,load,write} from './collect.mjs'
import {lib,prepare} from './common.mjs'
const {gate,...imp}=await lib()
const name='novu',ctx=await prepare(name,imp), results=[]
for(const prefix of ['mix','linked']){
 const [f,t,g]=prefix==='mix'?['filtered-novu','check-novu','filter-novu']:['linked-ids','linked-trial','linked-filter']
 const index=load(f+'.json'),plan=verify(g)
 for(const {arm,out} of load(t+'.json')){
  const rows=index.filter(x=>x.arm===arm&&!x.alias)
  if(!rows.length)continue
  const rules=out.map(x=>x.gate)
  const evidence={...await gate.collectGateEvidence(ctx.tree,rules,[],true),defaults:[],namedInstructionCitations:true}
  for(const {id,ids} of rows){
   const expected=plan.find(x=>x.id===id).input
   const actual=gate.gatePrompt(ids.map(s=>rules.find(r=>r.id===s)),evidence,false)
   const i=[...expected].findIndex((c,j)=>actual[j]!==c),lo=Math.max(i-40,0)
   const obj={arm,id,equal:actual===expected,len:[expected.length,actual.length],first:i,original:expected.slice(lo,lo+135),now:actual.slice(lo,lo+135)}
   console.log(id,arm,obj.equal,i,...obj.len)
   results.push(obj)
  }
 }
}
write('rebuild-'+Date.now()+'.json',results)
