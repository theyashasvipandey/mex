import {names,prepare,lib} from './common.mjs'
import {verify} from './collect.mjs'
const imp=await lib()
for(const name of names){
const c=await prepare(name,imp)
console.log(name,c.paths.length,c.cands.size,c.obs.length)
}
verify('writer')
