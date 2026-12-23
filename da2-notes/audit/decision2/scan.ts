import {PinnedTree} from "../../join/src/learn-deeper/git"
import {readPackageNotices} from "../../join/src/learn-deeper/package-notices"
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const pin="a341399765f8781ba5293f9ce4a24d77845c8c87"
const tree=await PinnedTree.open("../dev/repos/otel-python-contrib",pin)
assert.ok(tree)
const result=await readPackageNotices(tree, {origin:{host:"github.com",slug:"open-telemetry/opentelemetry-python-contrib"},until:"2026-05-23T00:00:00.000Z"})
const exp=JSON.parse(readFileSync("../audit/decision1/lookup2.json",'utf8')).rows.filter(x=>x.hits.length)
console.log(result.complete,result.proposals.map(x=>[x.text,x.anchors.scope]))
assert.deepEqual(result.proposals.map(x=>x.source.ref).sort(),exp.map(x=>x.readme).sort())
assert.equal(result.proposals.find(x=>x.source.ref.startsWith("util/"))?.text, JSON.parse(readFileSync('../audit/decision1/otel/genai.json','utf8')).cards.B)
assert.ok(result.complete)
console.log("Matched all eight positive cases and exact B with the May source cutoff.")
