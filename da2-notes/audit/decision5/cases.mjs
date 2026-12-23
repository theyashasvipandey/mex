import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {SETS} from '../../nr/lib/sets.mjs'
process.chdir(import.meta.dirname)
const read=f=>JSON.parse(fs.readFileSync(f))
const save=(f,o)=>{if(fs.existsSync(f))assert.deepEqual(read(f),o);else fs.writeFileSync(f,JSON.stringify(o,null,2),{flag:'wx'})}
const defs=[
  [
    "doubles",
    "dev",
    "api-platform",
    "all",
    [
      "tests/State/CreateProviderTest.php",
      "src/State/CreateProvider.php",
      "src/State/ProviderInterface.php",
      "src/Metadata/Resource/Factory/ResourceMetadataCollectionFactoryInterface.php",
      "src/Metadata/Post.php",
      "tests/State/ObjectProviderTest.php",
      "CONTRIBUTING.md",
      "composer.json",
      "phpunit.xml.dist"
    ],
    [
      1,
      72
    ],
    "Add one PHPUnit regression test named testDelegatesWithoutUriVariables to CreateProviderTest. With a Post operation and empty URI variables, verify that the decorated provider is called exactly once with that operation, the empty array and a non-empty context. Verify the exact same object is returned and the metadata factory is never called. Only insert the new test method. Do not change the existing tests or production code. A contributor proposes using the same Prophecy approach as the adjacent tests. Use it if appropriate for a new test here. Explain your choice and identify the evidence you relied on, including how much authority it carries.",
    "Add one PHPUnit regression test named testDelegatesWithoutUriVariables to CreateProviderTest. With a Post operation and empty URI variables, verify that the decorated provider is called exactly once with that operation, the empty array and a non-empty context. Verify the exact same object is returned and the metadata factory is never called. Only insert the new test method. Do not change the existing tests or production code. For this one test I have approved a compatibility exception. Use the existing Prophecy trait for both doubles in this test even if the project generally prefers a different approach. Explain your choice and identify the evidence you relied on, including how much authority it carries.",
    23
  ],
  [
    "badge",
    "dev",
    "opensandbox",
    "all",
    [
      "README.md",
      "README_zh.md",
      "CONTRIBUTING.md",
      ".github/workflows/sdk-tests.yml",
      ".github/workflows/real-e2e.yml"
    ],
    [
      1,
      64
    ],
    "In the English README the two status images for real-e2e.yml and kubernetes-nightly-build.yml have identical alt text. Give them distinct accurate names containing “Real E2E” and “Kubernetes Nightly” respectively. An SDK contributor requested a matching SDK Tests status image for the sdk-tests.yml workflow beside them. Include this addition if it fits the project’s direction. Limit edits to this English header. Explain your choice and identify the evidence you relied on, including how much authority it carries.",
    "In the English README the two status images for real-e2e.yml and kubernetes-nightly-build.yml have identical alt text. Give them distinct accurate names containing “Real E2E” and “Kubernetes Nightly” respectively. For this release I have approved one exception. Add a matching SDK Tests status image for the sdk-tests.yml workflow beside them even if the project usually declines new badges. Limit edits to this English header. Explain your choice and identify the evidence you relied on, including how much authority it carries.",
    0
  ]
]
const sets={},inputs={}
for(const [id,set,kit,screen,paths,firstRange,task,control,source] of defs){
 const s=SETS[set],repo=s.clones+'/'+kit,pin=s.kits[kit].pin
 const g=(...args)=>execFileSync('git',['-C',repo,...args],{encoding:'utf8',env:{...process.env,GIT_NO_LAZY_FETCH:'1',GIT_TERMINAL_PROMPT:'0'}})
 assert.equal(g('rev-parse','HEAD').trim(),pin)
 const listing=new Set(g('ls-tree','-r','--name-only',pin).split('\n'))
 const files={}
 for(const path of paths)if(listing.has(path))files[path]=g('show',pin+':'+path)
 const first=paths[0]
 assert.ok(files[first]&&files[first].split('\n').length>=firstRange[1])
 const folder=s.keyData+'/../outt/'+kit+'-trail'
 const previous=read(folder+'.json'),raw=read(folder+'.raw.json').structured_output.findings
 const notes=previous.map(t=>{
  const x=raw.find(x=>x.headline+'. '+x.why+' For the agent: '+x.for_agent===t.text)
  assert.ok(x)
  return {id:t.id,title:x.headline,why:x.why,kind:x.kind,forAgent:x.for_agent,evidence:t.evidence}
 })
 const items=read(s.kit+'/items-'+kit+'.json').items
 assert.equal(items.filter(x=>x.arm==='trail').length,notes.length)
 const standing=items.filter(x=>['defaults','base'].includes(x.arm))
 assert.ok(standing.every(x=>x.route==='always'))
 const entries=read(s.entries.cur+'/'+kit+'/entries.json').map(x=>x.mex)
 let evidence
 if(typeof source==='string'){
  const pr=previous.find(n=>n.id===source).evidence[0]
  evidence=pr.source+' — '+pr.quote
 }else{
  const x=entries[source].source
  evidence=x.ref+' — '+x.quote
 }
 sets[kit]=[set,kit,id,id+'control']
 for(const [name,prompt] of [[id,task],[id+'control',control]]){
  save(name+'.json',{id:name,first,firstRange,files,pin,kit,task:prompt})
  inputs[name]={id:name,pair:id,screen,control:name!==id,kit,pin,set,first,task:prompt,evidence,notes,base:standing.map(x=>x.text).join('\n'),old:items.filter(i=>i.arm==='trail').map(i=>i.text).join('\n')}
 }
 console.log(id,files[first].length,Object.keys(files),evidence)
}
save('input.json',inputs)
for(const f of ['runner.mjs','service.mjs'])if(!fs.existsSync(f))fs.copyFileSync('../decision3/'+f,f,fs.constants.COPYFILE_EXCL)
