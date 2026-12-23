import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { plan, loadFrozen } from "./plan.mjs";
import { isolationGaps, legacyWarnings } from "./isolation.mjs";

const doc = plan();
const comparator = { sameAgent: true, sameInputAndBase: true, sameToolAndTimeCaps: true,
  sameHistoryCutoff: true, isolatedNativeInstall: true, measuredContext: true, evidenceDigest: "a".repeat(64) };

test("the original draw remains frozen and the proposal preserves all strata", () => {
  assert.throws(() => loadFrozen(Buffer.from("{}")), /digest mismatch/u);
  assert.equal(doc.frozen.originalSessions, 46);
  assert.deepEqual(doc.blocks.map(t => t.task), loadFrozen().tasks.map(t => t.id));
  assert.deepEqual(doc.strata, {defaultsOnly:9,learnedOnly:4,mixed:4,baseOnly:0,harm:6});
  assert.equal(doc.byGrader.codex.mixed, 2);
  assert.equal(doc.byGrader.claude.mixed, 4);
  assert.deepEqual(doc.blocks.filter(t=>t.overlapsRepoInstructions).map(t=>t.task), ["sqlfluff-sql181"]);
  assert.equal(doc.blocks.filter(t=>t.repo==="distroless").length, 3);
});

test("one agent host per plan with distinct disposable runs and blind verdict keys", () => {
  assert.deepEqual(plan(), doc);
  assert.equal(doc.proposed.host, "claude-code");
  assert.equal(doc.proposed.separateCodexHost, "deferred");
  assert.equal(new Set(doc.blocks.flatMap(t=>t.sessions.map(s=>s.id))).size, 69);
  assert.equal(new Set(doc.blocks.flatMap(t=>t.sessions.flatMap(s=>s.gradeIds))).size, 138);
  assert.equal(new Set(doc.blocks.map(t=>t.sessions[0].arm)).size, 3);
  for (const t of doc.blocks) {
    assert.deepEqual(t.sessions.map(s=>s.arm).sort(),["alone","defaults","learned"]);
    assert.deepEqual(doc.proposed.arms.defaults, {...doc.proposed.arms.learned, learned:false});
  }
  for (const field of ["objection","title","body","issues","text","covers"])
    assert.ok(!JSON.stringify(doc).includes('"' + field + '":'));
});

test("matched comparator covers every task of each eligible repo including harm", () => {
  const p = plan({comparator:{click:comparator, jint:{...comparator,sameAgent:false}}});
  assert.equal(p.proposed.budget.sessions,73);
  assert.deepEqual(p.proposed.eligibility.jint.missing,["sameAgent"]);
  for (const t of p.blocks) assert.equal(t.sessions.some(s=>s.arm==="competitor"),t.repo==="click");
  const all=plan({comparator:Object.fromEntries(Object.keys(doc.byRepo).map(r=>[r,comparator]))});
  assert.equal(all.proposed.budget.sessions,92);
  assert.equal(all.proposed.budget.blindGrades,184);
  assert.throws(()=>plan({comparator:{unknown:comparator}}), /Unknown/u);
  assert.throws(()=>plan({comparator:{click:{...comparator,sameAgent:"yes"}}}), /evidence/u);
  assert.throws(()=>plan({comparator:{click:{...comparator,evidenceDigest:""}}}), /evidence/u);
});

test("unknown costs stay unknown, budget checks never grant execution", () => {
  assert.throws(()=>plan({run:true}), /Unknown scenario/u);
  assert.throws(()=>plan({quote:{'capCents|claudeGradeCents':0,codexGradeCents:0,fixedCents:0,sessionCents:0}}), /exactly/u);
  assert.equal(doc.proposed.budget.estimatedUSD,null);
  assert.equal(doc.proposed.budget.withinCap,null);
  assert.equal(doc.proposed.budget.sessionMinutesCap,1725);
  const q={sessionCents:100,claudeGradeCents:4,codexGradeCents:6,fixedCents:10,capCents:7600};
  const p=plan({quote:q});
  assert.equal(p.proposed.budget.estimatedUSD,76);
  assert.equal(p.proposed.budget.withinCap,true);
  assert.equal(p.proposed.maximumWithComparator.withinCap,false);
  assert.equal(p.executable,false);
  assert.equal(p.spendUSD,0);
  assert.ok(plan({quote:{...q,capCents:7599}}).proposed.gates.includes("over scenario cap"));
  for(const n of [-1,0.5,NaN,Number.MAX_SAFE_INTEGER]) {
    assert.throws(()=>plan({quote:{...q,sessionCents:n}}));
  }
});

function canary(arm) {
  const mex=["learned","defaults"].includes(arm);
  return {settingSources:"project",projectSettingsSanitized:true,outsideTemp:true,
    freshWorkspace:true,privateProfile:true,privateHome:true,offlineRepo:true,
    noUserPluginsOrMemory:true,baseAndPromptMatch:true,clockUnmodified:true,
    baseInstructionsConfirmed:true,diffAfterSetup:true,restored:true,noPrivateInputsInWorkspace:true,
    projectHookCount:0,explicitMexHookSets:Number(mex),competitorActive:arm==="competitor",
    defaultsObserved:mex,learnedAvailable:arm==="learned",learnedCanaryBeforeEdit:arm==="learned",
    unsentReceipts:0,nativeHookDigestMatches:true,checkoutRegistered:true,indexReady:true,
    stageReady:true,noSyntheticRenewals:true,noUnplannedNotes:true,automaticLearningDisabled:true,
    mexCalls:Object.fromEntries(["SessionStart","PreToolUse","PostToolUse","PostToolBatch","Stop"].map(k=>[k,Number(mex)]))};
}

test("an isolated single-read canary requires actual hook counts and only one source", () => {
  for (const arm of Object.keys(doc.proposed.arms)) {
    const e=canary(arm);
    assert.deepEqual(isolationGaps(arm,e),[]);
    for (const source of ["", "user", "user,project"]) {
      assert.ok(isolationGaps(arm,{...e,settingSources:source}).includes("project setting source"));
    }
    assert.ok(isolationGaps(arm,{...e,projectHookCount:1}).includes("project hooks"));
    assert.ok(isolationGaps(arm,{...e,mexCalls:{...e.mexCalls,PostToolBatch:2}}).includes("PostToolBatch"));
    assert.ok(isolationGaps(arm,{...e,clockUnmodified:false}).includes("clockUnmodified"));
    assert.ok(isolationGaps(arm,{...e,privateProfile:false}).includes("privateProfile"));
  }
});

test("no learned leakage, manufactured freshness, fallback binary or hidden decision", () => {
  for (const arm of ["alone","defaults","competitor"])
    assert.ok(isolationGaps(arm,{...canary(arm),learnedAvailable:true}).includes("learned inventory"));
  for (const flag of ["noSyntheticRenewals","noUnplannedNotes","nativeHookDigestMatches","indexReady","stageReady","learnedCanaryBeforeEdit"])
    assert.ok(isolationGaps("learned",{...canary("learned"),[flag]:false}).length);
  assert.ok(isolationGaps("defaults",{...canary("defaults"),defaultsObserved:false}).length);
  assert.ok(isolationGaps("alone").length);
});

test("original runner is inspected as inert text, never imported", () => {
  const src=name=>readFileSync(new URL("../../ra/"+name,import.meta.url),"utf8");
  const actual=legacyWarnings(src("lib.mjs"),src("run.mjs"));
  assert.equal(actual.length,8,JSON.stringify(actual));
});
