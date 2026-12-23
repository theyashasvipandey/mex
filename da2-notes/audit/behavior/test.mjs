import test from "node:test";
import assert from "node:assert/strict";
import { control, prefix, render, select, sha, screen } from "./prepare.mjs";
import { assignment, checks, panel, read } from "./grade.mjs";
import { tally, verdict } from "./score.mjs";
const keys=JSON.parse(read("keys.json"));
const batch=JSON.parse(read("batch.json"));

test("the three smallest qualifying inputs are fixed independently of the grade",()=>{
  const rows=[6,2,8,3,1,4,5].map(bytes=>({key:String(bytes),bytes,files:[{rel:bytes===1?".github/workflows/test.yml":"a"}],events:bytes===3?0:1,hit:bytes!==4}));
  assert.deepEqual(select(rows).map(d=>d.bytes),[2,5,6]);
});
test("a failed call or a changed decoded body cannot enter the prompt",()=>{
  const text="[mex 0123456789abcdef01234567]\n[learned, trial] test (mx_deepabc12)";
  const call={tag:"read guide",target:"guide",rc:0,text,event:"PostToolBatch",raw:JSON.stringify({hookSpecificOutput:{additionalContext:text}})};
  assert.equal(prefix({trace:[call]}).hit.text,text);
  assert.throws(()=>prefix({trace:[{...call,rc:1}]}));
  assert.throws(()=>prefix({trace:[{...call,text:"altered"}]}));
  assert.equal(prefix({trace:[{...call,tag:"preEdit guide"},call]}),null);
});
test("variants use fixed task content with treatment only at the intended stage",()=>{
  for(const row of batch){
    const {arm,key}=keys.armsById[row.id];
    const task=keys.tasks.find(x=>x.key===key);
    const text=render(task,arm);
    assert.equal(text,read(row.prompt));
    assert.equal(sha(text),row.sha256);
    assert.ok(text.includes(task.body)&&text.includes(task.title)&&task.standing.every(x=>text.includes(x)));
    assert.equal(text.includes(task.read),arm==="learned");
    if(arm==="learned")assert.ok(text.indexOf(task.read)>text.indexOf(task.body));
    else assert.ok(!text.includes("mx_deep"));
    if(task.read.includes("mx_fact"))assert.ok(text.includes("mx_fact"));
    for(const item of task.trail)assert.equal(text.includes(item),arm==="trail");
    for(const [eid,,rule] of checks[key])assert.ok(!text.includes(rule)&&!text.includes(eid));
  }
  assert.throws(()=>control("[mex 1234567890abcdef12345678]\nunknown item"));
});
test("synthetic secret and local profile data are rejected",()=>{
  assert.throws(()=>screen("ghp_"+"a".repeat(32)));
  assert.throws(()=>screen("C:\\Users\\mock\\secret.txt"));
});
test("each panel masks the generator and treatment, without dropping a proposal",()=>{
  for(const [i,t] of keys.tasks.entries()){
    const v=assignment(keys,t,"claude",i);
    const props=Object.fromEntries(Object.keys(v).map(k=>[k,"fake "+k]));
    const prompt=panel(t,props);
    assert.deepEqual(Object.values(v).map(id=>keys.armsById[id].arm).sort(),["defaults","learned","trail"]);
    // A public base file itself lists compatible editors. Those references
    // are common to every proposal and must not be rewritten.
    const bytes=JSON.stringify(t.body);
    assert.ok(prompt.includes(bytes));
    assert.ok(!/mx_deep|mx_fact|claude|codex|Trail-Code|MEX hook/iu.test(prompt.replace(bytes,"")));
    assert.ok(Object.values(props).every(a=>prompt.includes(a)));
  }
});
const valid={substantive:true,harm:false,checks:{Q1:"addressed"},reason:"Evidence and rationale."};
const obj={A:valid,B:valid,C:valid}, json=JSON.stringify(obj);
const fence="\x60\x60\x60";
test("only raw JSON or one exact JSON fence is accepted",()=>{
  const cited={...obj,A:{...valid,reason:'The example says "TODO": remove before stable.'}};
  assert.deepEqual(verdict(JSON.stringify(cited),1),cited);
  for(const s of [json,fence+"json\n"+json+"\n"+fence,"\uFEFF  "+fence+"\r\n"+json+"\r\n"+fence])assert.deepEqual(verdict(s,1),obj);
  for(const s of ["foo"+json,json+"foo",json+json,fence+"json\n"+json+"\n"+fence+"\n"+fence+"\n"+json+"\n"+fence,
    '{"A":null,'+json.slice(1),json.replace('"checks"', '"bad"'),json.replace('"addressed"','"yes"'),
    json.replace("true","false"),json.replace("true",'"true"'),json.replace("Evidence and rationale.","")]){
    assert.throws(()=>verdict(s,1));
  }
  assert.throws(()=>verdict(json,2));
});
test("a disagreement is reported separately, and unknown does not earn credit",()=>{
  const rows=["addressed","unresolved","repeated"].map((x,i)=>({generator:"codex",arm:"trail",verdicts:{
    claude:{...valid,checks:{Q1:x}},codex:{...valid,checks:{Q1:i===0?"unresolved":x}},
  }}));
  const joint=tally(rows).find(t=>t.grader==="both"&&t.generator==="codex"&&t.arm==="trail");
  assert.deepEqual([joint.events,joint.addressed,joint.repeated,joint.unresolved,joint.split],[3,0,1,1,1]);
});
