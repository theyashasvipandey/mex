import test from "node:test";
import assert from "node:assert/strict";
import { paired } from "./paired.mjs";

function row(kit,pr,arm,hit=false) {
  const result = {outcomes:[{event:"a",cleanEarly:hit,hits:[],ids:[],missingVisible:hit?[]:["missing"],
    status:hit?"early":"unknown"}],wrong:0,unknown:hit?0:1};
  return {tag:"t",build:{rev:arm,hook:arm,cli:arm},metrics:{kit,pr,arm,events:1,hookTokens:30,fileTokens:0,
    ms:23,early:0,late:0,changed:0,pointer:0,denied:0},details:{claude:result,codex:structuredClone(result)}};
}
const pair = (kit,n,hit) => [row(kit,n,"int"),row(kit,n,"candidate",hit)];

test("pairs by session, leaves a whole repository out and never imputes unknowns",()=>{
  const rows = [...pair("big",1,true),...pair("small",2,false),...pair("big",3,true)];
  const result = paired(rows.reverse());
  assert.equal(result.totals.candidate.claudeClean,2);
  assert.equal(result.totals.candidate.claudeUnknownWrong,1);
  assert.equal(result.totals.candidate.codexMissing,1);
  assert.equal(result.effects.claudeClean.without.find(x=>x.omit==="big").perSession,0);
  assert.deepEqual(result.effects.claudeClean.resampled95,[0,1]);
});
test("rejects mixed builds, duplicate arms and mismatched objections",()=>{
  const a = pair("a",2), b = pair("b",2);
  assert.throws(()=>paired([a[0]]),/missing arm/);
  assert.throws(()=>paired([...a,a[0]]),/inconsistent pair/);
  b[0].build.cli = "new";
  assert.throws(()=>paired([...a,...b]),/mixed builds/);
  a[1].details.codex.outcomes[0].event="other";
  assert.throws(()=>paired(a),/different objections/);
});
test("retains missing planned sessions and rejects unplanned replacements",()=>{
  const plan = {selected:[{kit:"a",cases:[{pr:1,events:1},{pr:2,events:1}]}]};
  const result = paired(pair("a",2),plan);
  assert.deepEqual(result.missingPairs,["a/1"]);
  assert.equal(result.effects.hookTokens.resampled95,null);
  assert.throws(()=>paired(pair("a",3),plan),/outside plan/);
});
