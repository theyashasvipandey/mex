import fs from 'node:fs'
import assert from 'node:assert/strict'
import {ask,sha} from '../round2/ask.mjs'
const follow=process.argv[3]==='g38'
const data=fs.readFileSync('audit/third-behavior/'+(follow?'followups/g38/':'')+'batch.json')
assert.equal(sha(data),follow?'cf6bf488b145951a242ae72b3c02762cc2b322d6a4275878aac7700fd48ecc77':'28feba319cb45d5127e786e4d32df999dd6e41ae52c3797762a1d950784ab27c')
for(const r of JSON.parse(data)){
 assert.equal(sha(r.prompt),r.sha256)
 ask(process.argv[2],r.key,r.prompt,{effort:'high'})
}
