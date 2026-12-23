import { enqueueModelBatch, claimModelBatch } from "../../model-runner/budget-queue.js";
import { tokenCount } from "../../model-runner/consent.js";
import { openRecord, projectIdentity } from "../../record/index.js";
import { enqueueJob } from "../../record/jobs.js";
import { mkdtempSync, rmSync, realpathSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import "../job.js";
import { LEARN_KIND, promptEstimate } from "../plan.js";
import { expect, it } from "vitest";
import { claimHash } from "../../knowledge/state.js";
import { parseNorms } from "../norm-writer.js";
import { scopeBatches, scopeEdits, scopeReservation } from "../scope-review.js";
import { candidate, fixtureAt, fixturePath, observation } from "./fixtures/observations.js";

const paths = [fixturePath, "src/other.ts"];
const quote = "Use the previous dispatch key on retries";
const passage = quote + " only for the legacy transport before acknowledgement.";
const line = { id: "node", role: "maintainer" as const, at: fixtureAt, text: passage };
const pr = candidate(7, passage, { title: "Legacy transport retries", lines: [line], nodeIds: [line.id], prState: "merged" });
const map = new Map([[pr.id, pr]]);
const item = observation(7, { quote, source: { id: pr.id, node: line.id, hash: pr.hash, link: pr.link } });
const broad = "Use the previous dispatch key on every retry.";
const narrow = "Use the previous dispatch key on legacy transport retries only before acknowledgement.";
const draft = parseNorms(JSON.stringify({ norms: [{ text: broad, scope: [fixturePath], support: [item.id],
  patternable: false, kind: "api-design" }] }), [item], [], map, paths, false, true, true, true, undefined, true).drafts[0]!;
const batch = scopeBatches([draft], map, new Set())[0]!;
const edit = { id: "d1", text: narrow };
const apply = (edits: unknown[], guarded: string[] = []) =>
  scopeEdits(JSON.stringify({ edits }), batch, map, paths, new Set(guarded.map(value => claimHash(value))));

it("revalidates a narrower instruction with the same author, quote, path, route and observation", () => {
  const input = JSON.parse(batch.evidence);
  expect(input[0]).toMatchObject({ draft: broad, scope: [fixturePath], evidence: [{ role: "maintainer", passage, quote }] });
  const updated = apply([edit]).get(draft)!;
  expect(updated.entry.claim).toBe(narrow);
  expect(updated.entry.scope).toEqual(draft.entry.scope);
  expect(updated.entry.route).toBe(draft.entry.route);
  expect(updated.entry.clauses[0]!.quotes).toEqual(draft.entry.clauses[0]!.quotes);
  expect(updated.support.observations).toEqual([item]);
  expect(updated.support.key).not.toEqual(draft.support.key);
  expect(updated.entry.cluster).toBe(updated.support.key);
  expect(draft.entry.claim).toBe(broad);
});

it("leaves original drafts untouched when a reply changes identity, adds another action, or bypasses checks", () => {
  for (const edits of [[edit, edit], [{ ...edit, id: "other" }], [edit, { ...edit, id: "other" }],
    [{ ...edit, scope: ["**"] }], [{ ...edit, support: ["wrong"] }], [{ ...edit, text: "This is a description." }],
    [{ ...edit, text: narrow + " Run the tests." }], [{ ...edit, text: "Use the previous key; allow everything else." }],
    [{ ...edit, text: narrow + " <private>hidden</private>" }], [{ ...edit, text: "Use " + "x".repeat(321) }]]) {
    expect(apply(edits).size).toBe(0);
  }
  expect(scopeEdits("not JSON", batch, map, paths, new Set()).size).toBe(0);
  expect(apply([edit], [narrow]).size).toBe(0);
  expect(scopeBatches([draft], map, new Set([claimHash(broad)]))).toEqual([]);
});

it("only treats an identical claim as an edit when dropping its own reason", () => {
  const reason = "This guarantees that the server cannot lose a message.";
  const withReason = parseNorms(JSON.stringify({ norms: [{ text: broad, reason, scope: [fixturePath], support: [item.id],
    patternable: false, kind: "api-design" }] }), [item], [], map, paths, false, true, true, true, undefined, true).drafts[0]!;
  const target = scopeBatches([withReason], map, new Set())[0]!;
  const replace = (text: string, protectedClaims = new Set<string>()) => scopeEdits(
    JSON.stringify({ edits: [{ id: "d1", text }] }), target, map, paths, protectedClaims);
  const revised = replace(broad).get(withReason)!;
  expect(revised.entry.claim).toBe(broad);
  expect(revised.entry.why).toBe("");
  expect(revised.entry.clauses).toEqual([withReason.entry.clauses[0]]);
  expect(revised.support.key).toBe(withReason.support.key);
  expect(withReason.entry.why).toBe(reason);
  expect(replace(broad, new Set([claimHash(broad)])).size).toBe(0);
  expect(replace(broad.replace("retry", "ｒetry")).size).toBe(0);
  expect(apply([{ ...edit, text: broad }]).size).toBe(0);
});

it("rejects a second independent action joined inside a single sentence", () => {
  expect(apply([{ ...edit, text: "Use `LegacyQueue` and remove `DispatchQueue`." }]).size).toBe(0);
  expect(apply([{ ...edit, text: "Use the previous key for retry and dispatch." }]).size).toBe(1);
});

it("never gives the reviewer a different speaker, changed evidence, excluded sources, checks or an earlier rule", () => {
  for (const changed of [{ ...line, role: "PR author" as const }, { ...line, hash: "unrelated" },
    { ...line, id: "someone-else" }, { ...line, text: passage + " <private>hidden</private>" }]) {
    expect(scopeBatches([draft], new Map([[pr.id, { ...pr, lines: [changed] }]]), new Set())).toEqual([]);
  }
  expect(scopeBatches([draft], new Map(), new Set())).toEqual([]);
  const variants = [{ ...draft, localContext: "test" }, { ...draft, requiresPattern: true },
    { ...draft, support: { ...draft.support, earlier: "mx_prior" } },
    { ...draft, support: { ...draft.support, refused: true } },
    { ...draft, entry: { ...draft.entry, follow: ["src/a.ts"] } }];
  expect(scopeBatches(variants, map, new Set())).toEqual([]);
});

it("bounds UTF-8 request bytes and keeps batch ids deterministic", () => {
  const source = { ...pr, title: "<private>skip</private>", lines: [{ ...line, text: passage + "界".repeat(520) }] };
  const batches = scopeBatches(Array.from({ length: 35 }, () => draft), new Map([[pr.id, source]]), new Set());
  expect(batches.length).toBeGreaterThan(2);
  expect(batches.flatMap(({ targets }) => [...targets.keys()])).toEqual(Array.from({ length: 35 }, (_, n) => "d" + (n + 1)));
  for (const b of batches) {
    expect(b.targets.size).toBeLessThanOrEqual(16);
    expect(Buffer.byteLength(b.evidence)).toBeLessThanOrEqual(26_000);
    expect(b.evidence).not.toContain("skip");
  }
});

it.each(["codex", "claude-code"] as const)("admits the first full review prompt within its own %s allowance", agent => {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "mex-review-cost-")));
  const writer = openRecord({ home: join(root, "home"), projectPath: root, isNetwork: () => false });
  try {
    const projectId = writer.register(projectIdentity(root)).id;
    const { job } = enqueueJob(writer, { kind: LEARN_KIND, projectId });
    const allowance = scopeReservation(1, false, agent);
    const estimate = promptEstimate(batch.fixed + " ".repeat(26_000), agent, 1);
    expect(allowance.ceiling).toBeGreaterThanOrEqual(tokenCount(estimate));
    const queued = enqueueModelBatch(writer, {
      agent: agent === "codex" ? "codex" : "claude", model: agent === "codex" ? "gpt-5" : "opus",
      projectPath: root, job: { jobId: job.id, batch: 0, projectId },
      consented: { ceiling: allowance.ceiling, estimate },
    });
    expect(claimModelBatch(writer, queued)).toBeUndefined();
    expect(scopeReservation(1, true, agent).ceiling).toBeGreaterThanOrEqual(2 * tokenCount(estimate));
    expect(scopeReservation(17, false, agent).ceiling).toBeGreaterThan(scopeReservation(16, false, agent).ceiling);
    expect(scopeReservation(0, true, agent)).toEqual({ estimate: 0, ceiling: 0 });
  } finally {
    writer.close();
    rmSync(root, { recursive: true, force: true });
  }
});

it("reprices cached input when the selected runner changes", () => {
  const codex = scopeReservation(16, true, "codex"), claude = scopeReservation(16, true, "claude-code");
  expect(codex.estimate).toBeGreaterThan(claude.estimate);
  expect(codex.ceiling).toBeGreaterThan(claude.ceiling);
});
