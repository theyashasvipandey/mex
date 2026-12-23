import { test } from "node:test";
import assert from "node:assert/strict";
import { decode, privateEnv, safeRelative, git } from "./practice-lib.mjs";
import { invalid } from "./evidence.mjs";
test("only the visible reply contributes to exposure", () => {
  const response = JSON.stringify({ systemMessage: "person", hookSpecificOutput: {
    permissionDecision: "deny", permissionDecisionReason: "stop", additionalContext: "context" } });
  const x = decode(response, "PreToolUse");
  assert.equal(x.denied, true);
  assert.equal(x.text, "stop");
  assert.equal(x.channels.length, 3);
  assert.equal(decode('{"decision":"block","reason":"stop"}', "Stop").text, "stop");
  assert.equal(decode('{"systemMessage":"person"}', "Stop").text, "");
  assert.equal(decode('{"hookSpecificOutput":{"additionalContext":"late"}}', "Stop").text, "late");
  assert.equal(decode("not JSON", "SessionStart").malformed, true);
  assert.equal(decode('{"hookSpecificOutput":{"hookEventName":"Stop"}}', "SessionStart").malformed, true);
});
test("offline Git, no inherited credentials or model environment, no traversal", () => {
  for (const path of ["../outside", "C:/file", "//share/test", "con", "../x", "src\\.git", ".git/config", "a:b", "dir/.GiT/config", "dir/..", "x./foo"])
    assert.throws(() => safeRelative(path));
  assert.equal(safeRelative("docs/README.md"), "docs/README.md");
  const e = privateEnv({user:"user",home:"home"}, "hook", "pkg");
  assert.equal(e.GIT_NO_LAZY_FETCH, "1");
  assert.equal(e.GIT_ALLOW_PROTOCOL, "file");
  assert.equal(e.MEX_SETUP_BACKGROUND_AGENTS, "0");
  assert.equal(e.MEX_OFFLINE, "1");
  assert.equal(e.GITHUB_TOKEN, undefined);
  assert.throws(() => git(".", { ...e, GIT_ALLOW_PROTOCOL: "https" }, []));
});
test("v3 refuses missing channel, disordered trace, hidden text and nonzero status", () => {
  const callTags = ["start","read","preEdit","edit","commit","stop"];
  const trace = callTags.map((tag,seq) => ({ tag, seq, ms:1, rc:0, raw:"{}", text:"", channels:[] }));
  const r = { v:3, at:"2026-12-01", clock:{offsetDays:1}, refresh:{}, files:1, fileInfo:[{}], callTags, calls:6, trace,
    rc:[0], text:[], skipped:[], headMissing:0, ruleLines:[], pointers:[], delivered:[], fixes:{blanket:false} };
  assert.equal(invalid(r), null);
  assert.equal(invalid({ ...r, trace:[] }), "missingTrace");
  for (const patch of [{ seq:1 }, { rc:1 }, { text:"extra" }, { channels:null }, { malformed:true }])
    assert.equal(invalid({ ...r, trace:[{ ...trace[0], ...patch }, ...trace.slice(1)] }), "invalidTrace");
  assert.equal(invalid({ ...r, text:[{ at:"start", text:"fabricated" }] }), "traceMismatch");
  assert.equal(invalid({ ...r, trace:[{ ...trace[0], blocked:true }, ...trace.slice(1)] }), "blockedBeforeEdit");
});
