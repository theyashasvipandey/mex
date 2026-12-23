import fs from 'node:fs'
process.chdir(import.meta.dirname)
const src=fs.readFileSync('context.mjs','utf8')
const s=src.slice(0,src.indexOf('const results=names.map')).replace(/^const sets=.*/m,"const sets={otel:['dev','otel-python-contrib','genai']}").replace(/^const task=n=>.*/m,"const task=n=>read(path.join(root,'audit/decision1/otel/genai.json'))")
const end=`
const data=task('genai')
const events=read(path.join(import.meta.dirname,'state/events.json'))
const results=[]
for(const stage of ['initial','reversal','cosmetic']){
  const source=path.join(import.meta.dirname,'state',stage)
  for(const t of events.rows){
    const name=t.readme
    const dest=fileIn(ws,name)
    assert.equal(fs.realpathSync(dest),dest)
    const orig=fs.readFileSync(path.join(import.meta.dirname,'state/initial',name),'utf8')
    if(stage==='initial')assert.equal(fs.readFileSync(dest,'utf8').replaceAll('\\r\\n','\\n'),orig)
    else fs.writeFileSync(dest,fs.readFileSync(path.join(source,name)))
  }
  const item=trial(actual,{...data,id:stage})
  assert.ok(item.exactFile)
  results.push(item)
  console.log(stage,item.calls.map(x=>x.text.length),item.calls.at(-1).text.includes('Package guidance'))
}
const state={pin,at,hook:sha(actual),entries:sha(entriesFile),results}
fs.writeFileSync(path.join(dir,'result.json'),JSON.stringify(state,null,2),{flag:'wx'})
`
fs.writeFileSync('observe.mjs',s+end,{flag:'wx'})
