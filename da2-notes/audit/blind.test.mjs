import { test } from "node:test";
import assert from "node:assert/strict";
import { queues } from "./blind.mjs";
const yes = {c:1,x:0,wrong:0}, no = {c:0,x:1,wrong:1};
const item = {id:"internal",claim:"Use the fixture.",hash:"rule"};
const source = {ref:"guide",quote:"Private evidence."};
const row = {kit:"example",pr:1,grade:[yes,no],event:{id:"one",hash:"event",block:"Reviewer correction"},
  item,source,arm:"candidate",kind:"early"};

test("one neutral question per pair, provenance hidden during coverage", () => {
  const q = queues();
  for (const arm of ["int","candidate","candidate"]) q.add({...row,arm});
  const {coverage,truth,links} = q.result();
  assert.equal(coverage.length,1);
  assert.equal(truth.length,1);
  assert.equal(truth[0].quote,source.quote);
  assert.deepEqual(Object.keys(coverage[0]).sort(),["id","objection","text"]);
  assert.ok(links.every(x => x.observations.length === 2));
});
test("a missing verdict stays open and absent or abbreviated messages get no credit", () => {
  const q = queues();
  for (const kind of ["pointer","claimOnly","canceledFile","correction","simulatedFile","unknownId"]) q.add({...row,kind});
  q.add({...row,grade:[yes,yes]});
  assert.deepEqual(q.result(),{coverage:[],truth:[],links:[]});
  q.add({...row,grade:[yes,{wrong:0}]});
  assert.equal(q.result().coverage.length,1);
  assert.equal(q.result().truth.length,0);
});
test("a no-objection control can still carry a disputed factual claim", () => {
  const q = queues();
  q.add({...row,event:null,kind:"late"});
  assert.equal(q.result().coverage.length,0);
  assert.equal(q.result().truth.length,1);
});
