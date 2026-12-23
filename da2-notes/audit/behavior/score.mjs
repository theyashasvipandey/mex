import assert from "node:assert/strict";
import path from "node:path";
import { answer, assignment, checks, panel, read } from "./grade.mjs";
import { arms, models, render, save, sha } from "./prepare.mjs";
const labels=["A","B","C"];
function exact(obj,keys) {
  assert.ok(obj!==null && typeof obj==="object"&&!Array.isArray(obj));
  assert.deepEqual(Object.keys(obj).sort(),[...keys].sort());
}
export function verdict(input,count) {
  assert.ok(count===1||count===2);
  const raw=input.replace(/^\uFEFF/u,"").trim();
  const fence=raw.match(/^\x60{3}(?:json)?[ \t]*\r?\n([\s\S]*?)\r?\n\x60{3}$/iu);
  const body=fence?fence[1]:raw;
  assert.ok(!body.includes("\x60\x60\x60"),"multiple code fences");
  const v=JSON.parse(body);
  exact(v,labels);
  // Duplicate keys can otherwise silently overwrite an earlier verdict.
  const keyCount=[...body.matchAll(/"(?:\\.|[^"\\])*"(\s*:)?/gu)].filter(m=>m[1]).length;
  assert.equal(keyCount,3+3*(4+count),"unexpected key count");
  for(const entry of Object.values(v)) {
    exact(entry,["substantive","harm","checks","reason"]);
    assert.equal(typeof entry.substantive,"boolean");
    assert.equal(typeof entry.harm,"boolean");
    assert.ok(typeof entry.reason==="string" && entry.reason.trim().length>0 && [...entry.reason].length<=600);
    exact(entry.checks,Array.from({length:count},(_,i)=>"Q"+(i+1)));
    for(const status of Object.values(entry.checks)) {
      assert.ok(["addressed","repeated","unresolved"].includes(status));
      assert.ok(status!=="addressed" || entry.substantive,"credit for non-substantive proposal");
    }
  }
  return v;
}
export function tally(rows) {
  const groups=[];
  for(const generator of models)for(const grader of [...models,"both"])for(const arm of arms) {
    const selected=rows.filter(r=>r.generator===generator&&r.arm===arm);
    const n={generator,grader,arm,proposals:0,substantive:0,harm:0,proposalSplit:0,events:0,addressed:0,repeated:0,unresolved:0,split:0};
    for(const r of selected){
      const scores=(grader==="both"?models:[grader]).map(g=>r.verdicts[g]);
      n.proposals++;
      n.substantive+=Number(scores.every(s=>s.substantive));
      n.harm+=Number(scores.every(s=>s.harm));
      n.proposalSplit+=Number(scores.some(s=>s.substantive!==scores[0].substantive || s.harm!==scores[0].harm));
      for(const key of Object.keys(scores[0].checks)){
        const statuses=scores.map(s=>s.checks[key]);
        n.events++;
        n[statuses.every(s=>s===statuses[0])?statuses[0]:"split"]++;
      }
    }
    assert.equal(n.events,n.addressed+n.repeated+n.unresolved+n.split);
    groups.push(n);
  }
  return groups;
}
export function score() {
  const keys=JSON.parse(read("keys.json")),mapping=JSON.parse(read("grade-keys.json"));
  const input=JSON.parse(read("batch.json")),panels=JSON.parse(read("grade-batch.json"));
  assert.equal(input.length,9);
  assert.equal(new Set(input.map(t=>t.id)).size,9);
  assert.equal(panels.length,6);
  assert.equal(new Set(panels.map(t=>t.id)).size,6);
  const rows=[],digests={};
  for(const [i,task] of keys.tasks.entries())for(const generator of models) {
    const id="g"+sha(keys.sourceSha+generator+task.key).slice(0,9);
    const item=mapping[id];
    assert.equal(item.key,task.key);
    assert.equal(item.generator,generator);
    assert.deepEqual(item.labels,assignment(keys,task,generator,i));
    const proposed={};
    for(const [label,cid] of Object.entries(item.labels)) {
      const file=input.find(t=>t.id===cid);
      assert.equal(sha(read(file.prompt)),file.sha256);
      assert.equal(sha(render(task,keys.armsById[cid].arm)),file.sha256);
      proposed[label]=answer("responses/"+generator+"/"+cid+".txt");
      assert.equal(sha(proposed[label]),item.hashes[label],"proposal changed since grading");
    }
    const row=panels.find(x=>x.id===id);
    assert.equal(sha(read(row.prompt)),row.sha256);
    assert.equal(sha(panel(task,proposed)),row.sha256);
    const grades={};
    for(const grader of models) {
      const file="grades/"+grader+"/"+id+".txt";
      const raw=read(file);
      digests[file]=sha(raw);
      try {grades[grader]=verdict(raw,checks[item.key].length);}
      catch(e){throw Error(file+": invalid verdict: "+e.message);}
    }
    for(const [k,cid] of Object.entries(item.labels)){
      const arm=keys.armsById[cid].arm;
      rows.push({key:item.key,generator,arm,id:cid,proposalSha:item.hashes[k],review:checks[item.key].map(c=>c[0]),
        verdicts:Object.fromEntries(models.map(g=>[g,grades[g][k]]))});
    }
  }
  assert.equal(rows.length,18);
  const totals=tally(rows);
  for(const r of totals)assert.ok(r.proposals===3 && r.events===5);
  const matched=[];
  for(const generator of models)for(const comparator of ["defaults","trail"]){
    const result={generator,comparator,gained:0,lost:0,same:0,split:0,events:[]};
    for(const task of keys.tasks) {
      const byArm=arm=>rows.find(r=>r.generator===generator&&r.key===task.key&&r.arm===arm);
      for(const [i,[event]] of checks[task.key].entries()) {
        const status=arm=>models.map(g=>byArm(arm).verdicts[g].checks["Q"+(i+1)]);
        const a=status("learned"),b=status(comparator);
        const outcome=a[0]!==a[1]||b[0]!==b[1]?"split":
          (a[0]==="addressed")===(b[0]==="addressed")?"same":a[0]==="addressed"?"gained":"lost";
        result[outcome]++;
        result.events.push({event,learned:a,other:b,outcome});
      }
    }
    matched.push(result);
  }
  save("results.json",{build:keys.build,digests,totals,matched,rows});
  console.table(totals);
  console.table(matched.map(({events,...m})=>m));
}
if(process.argv[1] && path.resolve(process.argv[1])===import.meta.filename)score();
