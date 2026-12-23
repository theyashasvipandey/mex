// Recheck the completed pilot without invoking either provider.
import test from "node:test";
import assert from "node:assert/strict";
import { models, arms, sha } from "./prepare.mjs";
import { read, answer, panel } from "./grade.mjs";
import { verdict } from "./score.mjs";
const json=file=>JSON.parse(read(file));
const keys=json("keys.json");
const mapping=json("grade-keys.json");
const result=json("results.json");

test("the completed collection matches both prompt manifests and receipt set",()=>{
  const frozen={
    "batch.json":"41ffdd084ccc78c6bd777228c5fe128858b3c8e77b297840162af9c19c0daad0",
    "grade-batch.json":"c7bb7201642822b0de5e3f1473f9290e6764a052a2574eef57e0d7eeca99c2c6",
    "results.json":"6f4dde60c8cdb5805eadd7c03ced5e95cb5daa800c89a6f0b4e6b3c39d75751e",
  };
  for (const [file,digest] of Object.entries(frozen)) assert.equal(sha(read(file)),digest,file);
  for (const file of ["batch.json","grade-batch.json"]) for (const row of json(file))
    assert.equal(sha(read(row.prompt)),row.sha256,row.prompt);
  assert.equal(new Set(Object.values(result.digests)).size,12);
  assert.equal(new Set(result.rows.map(r=>r.proposalSha)).size,18);
});

test("every real panel has three masked proposals from one task and one generator",()=>{
  const seen=new Set();
  for (const {id,prompt} of json("grade-batch.json")) {
    const {generator,key,labels}=mapping[id];
    assert.ok(models.includes(generator));
    assert.ok(!seen.has(key+generator));
    seen.add(key+generator);
    const task=keys.tasks.find(t=>t.key===key);
    const proposals={};
    assert.deepEqual(Object.keys(labels),["A","B","C"]);
    assert.deepEqual(Object.values(labels).map(cid=>keys.armsById[cid].arm).sort(),arms);
    for (const [label,cid] of Object.entries(labels)) {
      assert.equal(keys.armsById[cid].key,key);
      proposals[label]=answer("responses/"+generator+"/"+cid+".txt");
    }
    const raw=read(prompt);
    assert.equal(raw,panel(task,proposals));
    const masked=raw.replace(JSON.stringify(task.body),"");
    assert.ok(!/\b(?:mex|claude|codex|trail-?code|b0[1-9]|mx_[a-z0-9_]+)\b/iu.test(masked));
    assert.ok(!masked.includes(id));
  }
  assert.equal(seen.size,6);
});

test("raw grades lead back to the right judge, prompt, proposal and review",()=>{
  let count=0;
  for (const [id,{generator,key,labels}] of Object.entries(mapping)) {
    for (const grader of models) {
      const file="grades/"+grader+"/"+id+".txt";
      const raw=read(file);
      assert.equal(sha(raw),result.digests[file]);
      const data=verdict(raw,keys.tasks.find(t=>t.key===key).events);
      for (const [label,cid] of Object.entries(labels)) {
        const row=result.rows.find(r=>r.generator===generator&&r.id===cid);
        assert.equal(row.key,key);
        assert.equal(row.arm,keys.armsById[cid].arm);
        assert.equal(row.proposalSha,sha(answer("responses/"+generator+"/"+cid+".txt")));
        assert.deepEqual(data[label],row.verdicts[grader]);
        count+=Object.keys(data[label].checks).length;
      }
    }
  }
  assert.equal(count,60);
});
