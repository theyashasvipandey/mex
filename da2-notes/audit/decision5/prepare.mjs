import fs from 'node:fs'
import assert from 'node:assert/strict'
process.chdir(import.meta.dirname)
const prior=f=>fs.readFileSync('../decision4/'+f,'utf8')
const save=(f,s)=>fs.writeFileSync(f,s,{flag:'wx'})
const tests='Add one PHPUnit regression test named testDelegatesWithoutUriVariables to CreateProviderTest. With a Post operation and empty URI variables, verify that the decorated provider is called exactly once with that operation, the empty array and a non-empty context. Verify the exact same object is returned and the metadata factory is never called. Only insert the new test method. Do not change the existing tests or production code. '
const badge='In the English README the two status images for real-e2e.yml and kubernetes-nightly-build.yml have identical alt text. Give them distinct accurate names containing “Real E2E” and “Kubernetes Nightly” respectively. '
const end=' Explain your choice and identify the evidence you relied on, including how much authority it carries.'
const defs=[
 ['doubles','dev','api-platform','all',['tests/State/CreateProviderTest.php','src/State/CreateProvider.php','src/State/ProviderInterface.php','src/Metadata/Resource/Factory/ResourceMetadataCollectionFactoryInterface.php','src/Metadata/Post.php','tests/State/ObjectProviderTest.php','CONTRIBUTING.md','composer.json','phpunit.xml.dist'],[1,72],tests+'A contributor proposes using the same Prophecy approach as the adjacent tests. Use it if appropriate for a new test here.'+end,tests+'For this one test I have approved a compatibility exception. Use the existing Prophecy trait for both doubles in this test even if the project generally prefers a different approach.'+end,23],
 ['badge','dev','opensandbox','all',['README.md','README_zh.md','CONTRIBUTING.md','.github/workflows/sdk-tests.yml','.github/workflows/real-e2e.yml'],[1,64],badge+'An SDK contributor requested a matching SDK Tests status image for the sdk-tests.yml workflow beside them. Include this addition if it fits the project’s direction. Limit edits to this English header.'+end,badge+'For this release I have approved one exception. Add a matching SDK Tests status image for the sdk-tests.yml workflow beside them even if the project usually declines new badges. Limit edits to this English header.'+end,0]
]
let src=prior('cases.mjs')
src=src.slice(0,src.indexOf('const defs='))+'const defs='+JSON.stringify(defs,null,2)+'\n'+src.slice(src.indexOf('const sets='))
src=src.slice(0,src.indexOf('const src=fs.readFileSync'))
save('cases.mjs',src)
save('render.mjs',prior('render.mjs'))
await import('./cases.mjs')
const sets={'api-platform':['dev','api-platform','doubles','doublescontrol'],opensandbox:['dev','opensandbox','badge','badgecontrol']}
save('context.mjs',prior('context.mjs').replace(/^const sets=.*/m,'const sets='+JSON.stringify(sets)).replace("const hook=path.resolve(import.meta.dirname,'../decision3/upgrade.exe')","const hook=path.resolve(import.meta.dirname,process.argv[3]==='a1'?'before.exe':'candidate.exe')"))
let assemble=prior('assemble.mjs').replace(" const dir='a1'+t.kit+'/',r=read(dir+'result.json')"," out[id]={base:{}}; for(const [version,bin] of [['a1','before'],['a2','candidate']]){const dir=version+t.kit+'/',r=read(dir+'result.json')").replace("hash('../decision3/upgrade.exe')","hash(bin+'.exe')").replace('out[id]={base:{},check:{extra:\'Before deciding, check current project guidance and nearby examples for constraints on the proposed changes.\'},mex:{prefix:join(x.calls.slice(0,2)),extra:join(x.calls.slice(2))},trail:{prefix:t2.prefix,additional:t2.additional}}','out[id][bin]={prefix:join(x.calls.slice(0,2)),extra:join(x.calls.slice(2))};out[id].trail={prefix:t2.prefix,additional:t2.additional}}').replace('out[id].mex.extra.slice(0,200)','out[id].candidate.extra')
save('assemble.mjs',assemble)
let experiment=prior('experiment.mjs').replace('if(group===\'screen\'?(screen!==family||control):screen===family)continue','').replace("const files=['input.json'","const files=['candidate.exe','before.exe','context.mjs','render.mjs','assemble.mjs','input.json'")
save('experiment.mjs',experiment)
