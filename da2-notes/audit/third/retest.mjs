import fs from 'node:fs'
import assert from 'node:assert/strict'
import {ask,sha} from '../round2/ask.mjs'
const data=fs.readFileSync('audit/third-behavior/ref46/batch.json')
assert.equal(sha(data),'332ed811929961cf05c2c7f3bc4deb9de0c7a1142b7ced57664da124cbc2d2d7')
for(const row of JSON.parse(data)){
 assert.equal(sha(row.prompt),row.sha256)
 ask(process.argv[2],row.key,row.prompt,{effort:'high'})
}
