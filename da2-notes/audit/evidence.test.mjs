import assert from "node:assert/strict";
import test from "node:test";
import { cleanEarly, evidence, gradedEntries, scoreEvent, tokens } from "./evidence.mjs";

const id = "mx_deep123abc", claim = "Use the workspace formatter.";
const data = { mex: { id, source: { label: "Learned, trial. Review" }, scope: ["src/**"], one_line: claim }, text: claim };
const items = gradedEntries([data]);
const header = "[mex 0123456789abcdef01234567]\n";
const line = "[learned, trial] " + claim + " (" + id + ")";
const read = "read src/x";
const file = { id, text: claim, moment: "start", file: "AGENTS.md", named: false, doubted: false, tokens: 10 };
function fixture(at = read, body = line) {
  const callTags = ["start", "prompt", "preRead", "postRead", "read", "preEdit", "postEdit", "edit", "commit", "stop"];
  return { v: 2, at: "2026-01-01", clock: { offsetDays: 3 }, rc: [0], refresh: {}, headMissing: 0, skipped: [],
    files: 1, fileInfo: [{ rel: "src/x" }], fixes: { blanket: false, named: [] }, callTags, calls: callTags.length,
    text: [{ at, text: header + body }], delivered: [{ id, at, tokens: 12 }], pointers: [], ruleLines: [] };
}
const grade = { covers: { pair: { c: 1, x: 0 } } };
const classify = (r, entries = items, grades = grade) => scoreEvent(evidence(r, entries), entries, grades, "event", () => "pair");
test("clean credit requires affirmative grades without contradictions in this PR", () => {
  const check = (wrong, x, at = read) => cleanEarly(classify(fixture(at)), items, {
    wrong: { [items.get(id).hash]: { wrong } }, covers: { event: { x: 0 }, other: { x } }
  }, [{ hash: "event" }, { hash: "other" }], (_, e) => e);
  assert.equal(check(0, 0), true);
  assert.equal(check(0, 1), false);
  assert.equal(check(1, 0), false);
  assert.equal(check(undefined, 0), false);
  assert.equal(check(0, undefined), false);
  assert.equal(check(0, 0, "commit"), false);
});
test("exact claim before first edit, repeated exposure counted once", () => {
  for (const at of ["start", "prompt", read]) assert.equal(classify(fixture(at)).status, "early");
  const r = fixture();
  r.text.push({ at: "stop", text: header + line });
  const ev = evidence(r, items);
  assert.equal(classify(r).status, "early");
  assert.equal(ev.cost.hookTokens, 2 * tokens(header + line));
  assert.deepEqual(ev.occurrences.map(o => o.kind), ["early", "late"]);
});
test("the ID must appear in the same complete claim block", () => {
  for (const body of ["Use the workspace… (" + id + ")", claim + "\n(" + id + ")", "Do not " + line,
    line + " and something unrelated", "Before handing in:\n" + claim + "\n\nLearned from repo · \x60mex recall " + id + "\x60"]) {
    const result = classify(fixture(read, body));
    assert.equal(result.status, "unknown", body);
    assert.equal(result.legacy, true);
  }
  assert.equal(classify({ ...fixture(), text: [] }).status, "unknown");
  assert.equal(classify({ ...fixture(), text: [{ at: read, text: line }] }).status, "unknown");
  const longer = gradedEntries([{ ...data, text: claim + "\n\nApply it only on Windows." }]);
  assert.equal(classify(fixture(), longer).status, "unknown");
});
test("late hook or hand-in cannot be credited as pre-edit", () => {
  for (const at of ["preEdit src/x", "postEdit src/x", "edit src/x", "commit", "stop"])
    assert.equal(classify(fixture(at)).status, "late", at);
  const body = "Before you hand this in:\n\n" + claim + "\nLearned from review · \x60mex recall " + id + "\x60";
  assert.equal(classify(fixture("commit", body)).status, "late");
});
test("file model is separate, corrections and pointers still consume text", () => {
  const r = { ...fixture(), delivered: [], text: [], ruleLines: [file] };
  assert.equal(classify(r).status, "simulatedFile");
  for (const text of ["Correction: 1 more lines. Don't follow the lines marked mex:" + id + ".",
    "Correction: other lines in MEX's rule files may be out of date.", '- "Use the workspace…": removed.']) {
    const rec = { ...r, text: [{ at: "start", text: header + text }] };
    assert.equal(classify(rec).status, "omitted");
    assert.ok(evidence(rec, items).cost.fileTokens > 0);
    assert.ok(evidence(rec, items).cost.hookTokens > 0);
  }
  assert.equal(classify(fixture(read, "MEX is re-checking a learned rule: " + id)).status, "omitted");
  assert.equal(classify({ ...r, text: [{ at: "start", text: "Correction: 2 more lines in MEX's rule files." }] }).status, "unknown");
});
test("missing inventory, known omission and a fully graded miss are distinct", () => {
  const r = { ...fixture(), text: [], delivered: [] };
  assert.equal(classify(r).status, "omitted");
  assert.equal(classify(r, items, { covers: { pair: { c: 0, x: 0 } } }).status, "noCover");
  const unknown = classify(r, items, { covers: {} });
  assert.equal(unknown.status, "unknown");
  assert.deepEqual(unknown.missingVisible, []);
  assert.deepEqual(classify(fixture(), items, { covers: {} }).missingVisible, [id]);
});
test("missing pairs, clipped text, failures, ambiguous timing and no edit never earn credit", () => {
  assert.equal(classify(fixture(), items, { covers: {} }).status, "unknown");
  const r = fixture();
  for (const patch of [{ v: 1 }, { error: "timeout" }, { rc: [0, 1] }, { refresh: { stage: { rc: 1 } } },
      { headMissing: 1 }, { skipped: ["file"] }, { clock: {} }, { text: [{ at: read, text: "a".repeat(6000) }] },
      { callTags: r.callTags.map(x => x === "edit" ? "read" : x) },
      { callTags: r.callTags.map(x => x === "postEdit" ? "read" : x) }]) {
    assert.equal(classify({ ...r, ...patch }).status, "unusable");
  }
});
