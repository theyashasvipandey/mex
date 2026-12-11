import { describe, expect, it, vi } from "vitest";
import { Reviewers } from "../reviewers.js";
import { Gaps, newCandidate } from "../harvest/evidence.js";
import { recentPull, type Change } from "../harvest/forge.js";
import { finishRecentPulls } from "../harvest/index.js";
import { emptyHarvestEvidence } from "../harvest/estimate.js";
import type { HarvestCursor, HarvestPlan } from "../harvest/types.js";
import { newestRecentPulls, parseRecent, recentInput, recentReservation, RECENT_PROMPT_BYTES, type RecentPull } from "../recent-decisions.js";
import { recentProcess, recentProposal } from "../recent-publication.js";
import { duplicateMatcher } from "../existing-knowledge.js";
import type { LearningPlan } from "../plan.js";

const source = { host: "github.com" as const, slug: "example/renderer" };
const until = "2026-05-10T00:00:00.000Z";
const old = "2026-05-03T00:00:00.000Z";
const fresh = "2026-05-08T00:00:00.000Z";
const quote = "Do not patch display filters here.";
const act = (body: string, opts: object = {}) => ({ id: "node1", body, createdAt: old, authorAssociation: "MEMBER",
  author: { __typename: "User", login: "reviewer" }, ...opts });
const change = (options: Partial<Change["row"]> = {}, point = old, source: "closed" | "merged" = "closed"): Change => ({
  item: { source, point: { id: "3", at: point } }, threads: [],
  row: { number: 3, title: "Patch display filters", author: { __typename: "User", login: "author" },
    state: "CLOSED", body: "Propose a patch.", ...options },
});
const captured = (value: Change) => recentPull(value, { source, until }, new Set(), new Reviewers(), new Gaps());
const pull = (id: number, text = quote, at = old, source: RecentPull["source"] = "closed"): RecentPull => ({
  source, point: { id: String(id), at }, paths: ["src/filter.ts"], title: "Discussion",
  texts: [{ at, cite: true, text, link: "https://github.com/example/renderer/pull/" + id, node: "team" + id }],
});
const finding = (source: string, quote: string, for_agent = quote) =>
  ({ headline: "Display filters", why: "The team chose the upstream fix.", kind: "ruled_out", evidence: [{ source, quote }], for_agent });
const parse = (input: ReturnType<typeof recentInput>, findings: object[], duplicate: Parameters<typeof parseRecent>[2] = () => false) =>
  parseRecent(JSON.stringify({ findings }), input.sources, duplicate);

describe("recent decision evidence", () => {
  it("admits only team comments before the cutoff and marks resolved or outdated review threads", () => {
    const value = change({ comments: { nodes: [
      act(quote),
      act("The author proposes another patch.", { id: "self", author: { __typename: "User", login: "AUTHOR" } }),
      act("An outsider proposes another patch.", { id: "outsider", authorAssociation: "CONTRIBUTOR" }),
      act("An app proposes another patch.", { id: "app", author: { __typename: "Bot", login: "app" } }),
      act("An automated review proposes another patch.", { id: "automated", isCopilotCodeReview: true }),
      act("The comment at the cutoff.", { id: "cutoff", createdAt: until }),
      act("A comment after the cutoff.", { id: "after", createdAt: "2026-05-11T00:00:00.000Z" }),
      act("A comment edited at the cutoff.", { id: "edit", updatedAt: until }),
    ] } });
    value.threads = [{ isResolved: true, path: "src/filter.ts", comments: { nodes: [
      act("Use the replacement filter.", { id: "thread", authorAssociation: "COLLABORATOR" }),
    ] } }];
    expect(captured(value)?.texts.map(({ node, cite, actedOn }) => [node, cite, actedOn])).toEqual([
      [undefined, false, undefined], ["node1", true, undefined], ["thread", true, true],
    ]);
    for (const state of ["closed", "merged"] as const) {
      expect(captured(change({}, until, state))).toBeUndefined();
      expect(captured(change({}, "2026-05-11T00:00:00.000Z", state))).toBeUndefined();
    }
    expect(captured(change({ mergedAt: old }))).toBeUndefined();
  });

  it("keeps the newest changes in each state and bounds UTF-8 prompt bytes", () => {
    const make = (count: number, source: RecentPull["source"], start: number) =>
      Array.from({ length: count }, (_, index) => {
        const item = pull(start + index, "é".repeat(1500), new Date(Date.parse(old) + index * 60_000).toISOString(), source);
        item.texts = Array.from({ length: 5 }, () => item.texts[0]!);
        return item;
      });
    const inputs = [...make(51, "closed", 100), ...make(52, "merged", 200)];
    const newest = newestRecentPulls(inputs, until);
    expect(newest.filter(row => row.source === "closed")).toHaveLength(25);
    expect(newest.filter(row => row.source === "merged")).toHaveLength(40);
    expect(newest[0]?.point.id).toBe("251");
    expect(newest.some(row => row.point.id === "200")).toBe(false);
    const { prompt, sources } = recentInput(inputs, [], until);
    expect(Buffer.byteLength(prompt)).toBeLessThanOrEqual(RECENT_PROMPT_BYTES);
    expect(prompt).toContain('"id":"p251"');
    expect(prompt).not.toContain('"id":"p200"');
    expect([...sources.values()].every(item => item.text.length <= 800)).toBe(true);
  });

  it("rejects paraphrases, foreign citations, and quoted proposal descriptions", () => {
    const unit = pull(3);
    unit.texts.push({ at: old, cite: false, text: "Propose a patch." });
    const input = recentInput([unit], [], until);
    expect(parse(input, [finding("s2", quote)])?.decisions).toHaveLength(1);
    expect(parse(input, [finding("s2", "Never patch display filters here."), finding("s3", "Propose a patch."),
      finding("s999", quote)])?.decisions).toEqual([]);
  });

  it("takes revert evidence from the commit message and links to the source forge", () => {
    const commit = "a".repeat(40);
    const candidate = newCandidate({ id: "git:revert:" + commit, kind: "revert", at: old,
      link: "https://github.com/example/renderer/commit/" + commit, hash: "capture",
      text: "Discussion from a separate pull request.", recentMessage: quote,
      changedPaths: ["src/filter.ts"], nodeIds: [], reviewers: [] });
    const input = recentInput([], [candidate, { ...candidate, at: until, recentMessage: "After cutoff." }], until);
    expect(input.prompt).toContain(quote);
    expect(input.prompt).not.toMatch(/separate pull request|After cutoff/u);
    const item = parse(input, [finding("s1", quote)])?.decisions[0];
    expect(item).toBeDefined();
    const plan = { source: { host: "gitlab.com", slug: source.slug } } as LearningPlan;
    expect(recentProposal(item!, plan, { id: "fixture", version: "fixture" }, () => true).proposal.source.ref)
      .toBe("https://gitlab.com/example/renderer/-/commit/" + commit);
  });

  it("checks newer accepted changes for explicit reversals and verifies claimed contradiction citations", () => {
    const original = pull(3);
    const reversal = { ...pull(9, "Patch display filters.", fresh, "merged"), title: "fix: Patch display filters (#9)" };
    const input = recentInput([original, reversal], [], until);
    const id = [...input.sources.values()].find(item => item.cite && item.pull === 3)!.id;
    const policy = finding(id, quote);
    expect(parse(input, [policy])?.decisions).toEqual([]);
    const stillClosed = recentInput([original, { ...reversal, source: "closed" }], [], until);
    expect(parse(stillClosed, [policy])?.decisions).toHaveLength(1);
    const newDirection = recentInput([original, { ...reversal, title: "Correct the upstream integration", texts: [] }], [], until);
    const restated = finding([...newDirection.sources.values()].find(item => item.cite)!.id, quote);
    expect(parse(newDirection, [{ ...restated, superseded_by: [{ source: "p9", quote: "Correct the upstream integration" }] }])?.decisions).toEqual([]);
    expect(parse(newDirection, [{ ...restated, superseded_by: [{ source: "p9", quote: "An invented reversal" }] }])?.decisions).toHaveLength(1);
  });

  it("routes a changelog policy to the ordinary writer and drops existing instructions", () => {
    const policy = "Write changelog entries as separate fragments.";
    const input = recentInput([pull(3, policy)], [], until);
    const result = parse(input, [finding("s2", policy)])!;
    expect(result.decisions).toEqual([]);
    expect(recentProcess(result.process).observations).toMatchObject([{ quote: policy, kind: "process", pull: 3 }]);
    expect(parse(input, [finding("s2", policy)], duplicateMatcher([policy]))?.process).toEqual([]);
  });

  it("ranks newer findings first, breaking date ties by distinct support, and keeps eight", () => {
    const subjects = ["renderer", "pipeline", "timer", "executor", "serializer", "listener", "middleware", "observer", "wrapper", "registry"];
    const claims = subjects.map(subject => "Switch the " + subject + " to asynchronous lifecycle callbacks.");
    const input = recentInput([...claims.map((text, i) => pull(i + 1, text, i === 1 ? fresh : old)), pull(20, claims[2]!)], [], until);
    const citations = (text: string) => [...input.sources.values()].filter(item => item.cite && item.text === text)
      .map(item => ({ source: item.id, quote: text }));
    const findings = claims.map(text => ({ ...finding("", text), evidence: citations(text) }));
    const kept = parse(input, findings)?.decisions;
    expect(kept).toHaveLength(8);
    expect(kept?.slice(0, 2).map(item => [item.for_agent, item.support])).toEqual([[claims[1], 1], [claims[2], 2]]);
  });

  it("reserves one call and prices the measured fixture input independently of the approval ceiling", () => {
    const input = recentInput([pull(3), pull(5, "Keep display adapters outside the rendering package.", fresh, "merged")], [], until);
    const compute = vi.fn(() => recentReservation("codex", input.prompt));
    expect(compute()).toMatchObject({ estimate: expect.any(Number), ceiling: recentReservation("codex").ceiling });
    expect(compute.mock.results[0]?.value.estimate).toBeLessThan(compute.mock.results[0]?.value.ceiling);
    console.info("Recent fixture", Buffer.byteLength(input.prompt), "prompt bytes", compute.mock.results[0]?.value);
  });

  it("reuses harvested rows and rereads only still-needed weekly references", async () => {
    const current = pull(7, quote, fresh);
    const older = pull(3);
    const atCutoff = pull(4, quote, until);
    const cursor: HarvestCursor = { sources: {}, recentPulls: [current],
      run: { id: "sample", requests: 0, evidence: emptyHarvestEvidence } };
    const plan = { checkout: "fixture", head: "head", source, until, requestBudget: 2,
      inventory: { revertLinks: {} } } as HarvestPlan;
    const graphql = vi.fn(async (query: string) => {
      expect(query).toContain("pullRequest(number:3)");
      expect(query).not.toContain("pullRequest(number:7)");
      const row = change({ comments: { nodes: [act(quote)] }, closedAt: old }).row;
      return { repository: { p0: row } };
    });
    const get = vi.fn(async () => { throw new Error("Unexpected REST read"); });
    const deps = { client: { repo: source, anonymous: false, graphql, get },
      tree: { root: plan.checkout, head: plan.head, paths: () => [] } as unknown as NonNullable<Parameters<typeof finishRecentPulls>[2]["tree"]> };
    await finishRecentPulls(plan, cursor, deps);
    expect(graphql).not.toHaveBeenCalled();
    cursor.recentRefs?.push(older, atCutoff);
    await finishRecentPulls(plan, cursor, deps);
    expect(graphql).toHaveBeenCalledTimes(1);
    expect(get).not.toHaveBeenCalled();
    expect(cursor.recentPulls?.map(item => item.point.id)).toEqual(["7", "3"]);
    expect(cursor.recentRefs).toEqual([current, older].map(({ source, point }) => ({ source, point })));
  });
});
