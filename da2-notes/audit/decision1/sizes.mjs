import {tokens} from '../evidence.mjs'
import {read,save} from './batch.mjs'
import {sha} from './runner.mjs'
import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const pin=read('lookup.json').pin
const data=[]
for(const r of read('lookup2.json').rows.filter(x=>x.hits.length)){
 const h=r.hits[0]
 const pointer='Project context\nPackage guidance · '+r.readme+'#L'+h.start+'-L'+h.end
 const src=execFileSync('git',['-C','../../dev/repos/otel-python-contrib','cat-file','blob',pin+':'+r.readme],{env:{...process.env,GIT_NO_LAZY_FETCH:'1',GIT_TERMINAL_PROMPT:'0'}}).toString()
 assert.equal(sha(src),r.fileSha)
 const notice=src.split('\n').slice(h.start-1,h.end).join('\n')
 assert.equal(sha(notice),h.bodySha)
 data.push({file:r.readme,pointer:tokens(pointer),full:tokens(pointer+'\n'+notice),chars:notice.length})
}
if(!fs.existsSync('sizes.json'))save('sizes.json',data)
else assert.deepEqual(read('sizes.json'),data)
console.table(data.map(x=>({...x,file:x.file.split('/')[1]})))
