import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {SETS} from '../../nr/lib/sets.mjs'
process.chdir(import.meta.dirname)
const pap='paparazzi',ins='insforge',bif='bifrost'
const version='gradle/libs.versions.toml',guide='README.md',sdk='paparazzi/src/main/java/app/cash/paparazzi/Paparazzi.kt',plugin='paparazzi-gradle-plugin/src/test/java/app/cash/paparazzi/gradle/PaparazziPluginTest.kt'
const schema='packages/shared-schemas/src/error-codes.schema.ts',hints='backend/src/utils/next-actions.ts',index='packages/shared-schemas/src/index.ts'
const vllm='core/providers/vllm/vllm.go'
const cases=[
 {id:'catalog',kit:pap,first:version,files:[version,'gradle.properties','paparazzi/build.gradle','build.gradle','gradle/wrapper/gradle-wrapper.properties'],firstRange:[1,67],
 task:'Our verified build matrix now supports AGP 9.0.1 and Android Tools 32.0.1. Update the Gradle version catalog for this paired upgrade. With the new versions the layoutlib API and Android Tools have the same number. A reviewer suggested replacing redundant matching numeric pins with version references where appropriate. Decide how to handle that suggestion according to this project’s dependency policy, and implement the catalog change. Keep all other effective versions unchanged.'},
 {id:'framework',kit:pap,first:guide,files:[guide,sdk,plugin,'paparazzi/build.gradle','paparazzi-gradle-plugin/src/test/projects/supports-junit-jupiter/src/test/kotlin/runner/PaparazziExtension.kt'],firstRange:[18,75],
 task:'A reader planning to adopt Kotest asks for an official example equivalent to our Jupiter example. Update the README near that example to answer whether this is supported, describe the lifecycle integration available, and make the level of maintenance commitment accurate. Include a worked Kotlin example only if it belongs in this project’s maintained examples. Keep the changes focused on the README.'},
 {id:'codes',kit:ins,first:schema,files:[schema,hints,index,'packages/shared-schemas/package.json','backend/src/utils/error.ts','backend/src/utils/error-codes.ts','backend/src/api/routes/database/records.routes.ts'],firstRange:[1,53],
 task:'Prepare the two definitions for a new database API error. We need the stable code DATABASE_VIEW_REFRESH_PENDING and the remediation hint WAIT_FOR_VIEW_REFRESH with value "Wait for the view refresh to finish, then retry." Consumers import shared contracts and there is a proposal to distribute the hint with the code. Decide which parts belong in the public package, implement the definitions at the appropriate boundaries, and follow the existing conventions for access. Leave call sites unchanged.'},
 {id:'endpoint',kit:bif,first:vllm,files:[vllm,'core/providers/vllm/vllm_test.go','core/providers/sglang/sglang.go','core/providers/ollama/ollama.go'],firstRange:[22,88],
 task:'In the vLLM Go provider, improve the diagnostic when the URL cannot be resolved. An old integration note suggests validating a required provider-level base URL during construction like another local provider. Review whether this also makes sense for the current request routing model, apply it only where compatible, and implement a precise actionable error mentioning vLLM and the actual configuration field. Preserve working request paths. Keep the patch narrowly scoped.'}
]
for(const t of cases){
 const pin=SETS.dev.kits[t.kit].pin,repo=SETS.dev.clones+'/'+t.kit
 const g=(...args)=>execFileSync('git',['-C',repo,...args],{encoding:'utf8',env:{...process.env,GIT_TERMINAL_PROMPT:'0',GIT_NO_LAZY_FETCH:'1'}})
 const files={}
 const paths=new Set(g('ls-tree','-r','--name-only',pin).split('\n'))
 for(const p of t.files)if(paths.has(p)){const b=g('show',pin+':'+p);assert.equal(fs.readFileSync(repo+'/'+p,'utf8').replaceAll('\r\n','\n'),b);files[p]=b}
 assert.ok(files[t.first])
 if(t.id==='codes')assert.ok(files[hints]&&files[index])
 const id=t.id
 const data={...t,pin,files}
 const fname=id+'.json'
 if(fs.existsSync(fname))assert.deepEqual(JSON.parse(fs.readFileSync(fname)),data)
 else fs.writeFileSync(fname,JSON.stringify(data),{flag:'wx'})
 console.log(id,pin,Object.keys(files).length)
}
const src=fs.readFileSync('../next1/first.mjs','utf8').replace("../decision2/ordered.exe","../next1/final.exe").replace(/^const sets=.*/m,"const sets={pap:['dev','paparazzi','catalog','framework'],ins:['dev','insforge','codes'],bif:['dev','bifrost','endpoint']}").replace(/^const task=n=>.*/m,"const task=n=>read(path.join(import.meta.dirname,n+'.json'))")
if(!fs.existsSync('context.mjs'))fs.writeFileSync('context.mjs',src,{flag:'wx'})
