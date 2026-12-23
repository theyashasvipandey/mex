import { expect, it } from "vitest";
import { candidate, fixtureAt, observation } from "./fixtures/observations.js";
import { normParts, parseNorms, preferenceBatches, writerSources } from "../norm-writer.js";
import { prUnits } from "../pr-units.js";
import { sourceDigest } from "../source.js";
import { parseTriage, triageParts, type Observation } from "../triage.js";
import type { Candidate } from "../harvest/types.js";

const reviewer = sourceDigest("same reviewer");
const files = ["src/billing/card/pay.ts", "src/billing/wire/pay.ts"];
const paths = [...files, "src/session/index.ts"];
function review(number: number, file: string, quote: string) {
  const id = "IC_fixture" + number, hash = sourceDigest(quote);
  const current = candidate(number, quote, { kind: "review-thread", path: file, changedPaths: [file], prState: "merged",
    reviewers: [reviewer], lines: [{ id, text: quote, at: fixtureAt, role: "maintainer", hash, path: file, reviewer }] });
  const item = observation(number, { quote, sourceKind: "review-thread", response: "changed", scope: [file],
    kind: number === 1 ? "api-design" : "conventions", stated_as_rule: false, norm: "Prefer `invoiceKey` for invoice lookups.",
    source: { id: current.id, node: id, link: current.link, hash, reviewers: [reviewer] } });
  return { current, item };
}
const first = review(1, files[0]!, "I think `invoiceKey` is better than `payment` for invoice lookups.");
const second = review(2, files[1]!, "Prefer `invoiceKey` over `key` for invoice lookups.");
const other = observation(3);
const items = [first.item, other, second.item];
const candidates = new Map([first, second].map(x => [x.current.id, x.current]));
function group(a = first.item, b = second.item, third = other, map = candidates, enabled = true, rest: Observation[] = []) {
  const options = { decisions: true, sources: writerSources([a, third, b, ...rest], map, paths) };
  return preferenceBatches([[a, third], [b, ...rest]], [], map, options, enabled);
}

it("reunites two explicit preferences without duplicate rows or additional requests", () => {
  const jobs = group();
  expect(jobs).toHaveLength(2);
  expect(jobs.flatMap(x => x.batch.map(item => item.id)).sort()).toEqual(items.map(item => item.id).sort());
  expect(jobs[0]!.batch).toEqual([other]);
  const { batch, preferences } = jobs[1]!;
  const parts = normParts(batch, [], false, true, { decisions: true, sources: new Map(), preferences });
  expect(parts.evidence).toContain('"name":"invoiceKey"');
  expect(JSON.parse(parts.evidence.split("\n").at(-1)!)[0].ids.sort()).toEqual(["o1", "o2"]);
  expect(group(undefined, undefined, undefined, undefined, false).map(job => job.batch)).toEqual([[first.item, other], [second.item]]);
});

it("does not infer recurrence from ambiguous, disputed, unrelated or unverified reviews", () => {
  const changed = (patch: Partial<Candidate>) => new Map(candidates).set(second.current.id, { ...second.current, ...patch });
  for (const rows of [
    group(first.item, { ...second.item, pull: first.item.pull }),
    group(first.item, { ...second.item, response: "disputed" }),
    group(first.item, { ...second.item, source: { ...second.item.source, reviewers: [sourceDigest("other")] } }),
    group(first.item, second.item, { ...other, quote: "Do not use `invoiceKey`." }),
    group(first.item, second.item, other, changed({ prState: "closed" })),
    group(first.item, second.item, other, changed({ changedPaths: [] })),
    group(first.item, second.item, other, changed({ lines: [] })),
    group(first.item, second.item, other, changed({ lines: [{ ...second.current.lines![0]!, hash: sourceDigest("stale") }] })),
    group(first.item, second.item, other, candidates, true, Array.from({ length: 255 }, (_, index) => observation(index + 10))),
  ]) expect(rows.flatMap(job => job.preferences)).toEqual([]);
  const distant = review(2, paths[2]!, second.item.quote);
  expect(group(first.item, distant.item, other, new Map(candidates).set(distant.current.id, distant.current))[1]!.preferences).toEqual([]);
});

it("rejects a joint mandate, a reversed comparison, scope inflation and attempted enforcement", () => {
  const { batch, preferences } = group()[1]!;
  const text = "When looking up an invoice, prefer `invoiceKey` for the identifier.";
  const parse = (more = {}) => parseNorms(JSON.stringify({ norms: [{ text, scope: ["src/billing/**"], support: ["o1", "o2"],
    kind: "api-design", patternable: false, ...more }] }), batch, [], candidates, paths, false, true, true, true, undefined, true, preferences);
  expect(parse().drafts).toHaveLength(1);
  for (const bad of [{ text: text.replace("prefer", "use") }, { text: text.replace("prefer", "always prefer") },
    { text: text.replace("invoiceKey", "key") }, { scope: "repo" }, { scope: ["src/**"] }, { scope: [files[0]] },
    { patternable: true }, { check: {} }]) {
    expect(parse(bad).drafts).toEqual([]);
    expect(parse(bad).drops.preference).toBe(1);
  }
});

it("keeps a whole qualifying rejection paragraph from a long source without the example or unrelated text", () => {
  const quote = "This is a breaking change.";
  const block = "We should not accept that replacement. " + quote + " Unless no clients depend on it, keep the original contract.";
  const text = block + "\n\n```ts\nconst hiddenExample = 2\n```\n\n" + "Long follow-up. ".repeat(55);
  const current = candidate(4, text, { lines: [{ id: "IC_fixture4", at: fixtureAt, text, role: "maintainer" }] });
  const x = observation(4, { quote, kind: "compatibility", form: "decision", source: { id: current.id, link: current.link,
    node: "IC_fixture4", hash: current.hash } });
  const map = new Map([[current.id, current]]);
  expect(writerSources([x], map, paths).get(x.id)?.context).toBeUndefined();
  expect(writerSources([x], map, paths, true).get(x.id)?.context).toBe(block);
});

it("recovers only a unique word-internal apostrophe and retains original eligibility and quote", () => {
  const q = "We don't accept this change because it adds overhead to every request.";
  const original = q.replace("'", "’");
  const parse = (text: string, quote = q, version = 36) => {
    const current = candidate(4, text, { prState: "closed", kind: "closed-pr",
      lines: [{ id: "IC_fixture4", at: fixtureAt, role: "maintainer", text }] });
    const units = prUnits([current]);
    expect(triageParts(units, 36)).toEqual(triageParts(units, 35));
    return parseTriage(JSON.stringify({ o: [{ i: "i1", q: quote, n: "Avoid additional request overhead.", w: "Performance.",
      f: "decision", g: false, k: "size-performance", s: [paths[0]], r: "unknown" }] }), units, new Map([[current.id, current]]), version);
  };
  expect(parse(original, q, 35).observations).toEqual([]);
  expect(parse(original).observations[0]).toMatchObject({ quote: original, stated_as_rule: false, response: "unknown", sourceKind: "closed-pr" });
  for (const bad of [parse(original + " " + original), parse(original, q.replace("overhead", "work")),
    parse("Keep `users’keys` unchanged.", "Keep `users'keys` unchanged."), parse("Preserve ’key’.", "Preserve 'key'.")])
    expect(bad.observations).toEqual([]);
});
