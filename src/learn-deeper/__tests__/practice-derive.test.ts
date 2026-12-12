import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { candidate, observation } from "./fixtures/observations.js";
import { recentInput, parseRecent, type RecentPull } from "../recent-decisions.js";
import { recentProposal } from "../recent-publication.js";
import { parseDocs, parseNorms, type Draft } from "../norm-writer.js";
import { derivePracticeCheck } from "../practice-derive.js";
import { handInProcessRule, practiceFollows, type MergedPull, type PracticeCheck } from "../practice.js";
import { routeEntry } from "../route.js";
import type { LearningPlan } from "../plan.js";
import type { ProofResult } from "../prove.js";

const development = "Open pull requests against the upstream `development` branch.";
const body = "In the pull request body, explain the problem, what the code solves, and how the fix works.";
const branchName = "Name the contribution branch `<your name>/<feature|bug>/<short descriptor>`.";

function pull(over: Partial<MergedPull> = {}): MergedPull {
  return {
    number: 1, mergedAt: "2026-05-01T00:00:00.000Z", title: "fix: thing", body: "Notes.\n",
    base: "main", head: "feat/1", files: ["src/a.ts"], filesTruncated: false,
    commits: ["fix: thing"], commitsTruncated: false, bot: false, ...over,
  };
}

function derived(text: string): PracticeCheck {
  const check = derivePracticeCheck(text);
  if (!check) throw new Error(`expected a check for: ${text}`);
  return check;
}

describe("deriving a merge check from the rule text", () => {
  it("reads the three contribution lines that a writer left unchecked", () => {
    expect(derived(development)).toEqual({ form: "base-branch", base: { anyOf: ["development"] } });
    expect(derivePracticeCheck(body)).toBeUndefined();
    const head = derived(branchName);
    expect(head.form).toBe("head-branch");
    expect(practiceFollows(head, pull({ head: "ada/feature/search" }))).toBe(true);
    expect(practiceFollows(head, pull({ head: "ada/bug/search" }))).toBe(true);
    expect(practiceFollows(head, pull({ head: "ada/chore/search" }))).toBe(false);
    expect(practiceFollows(head, pull({ head: "feature/search" }))).toBe(false);
  });

  it("reads a base branch from a target and from a ban, and skips a qualified or unrelated branch", () => {
    expect(derived("Target `develop`, not `master`.")).toEqual({ form: "base-branch", base: { anyOf: ["develop"] } });
    expect(derived("Target the stable branch for transport fixes.")).toEqual({ form: "base-branch", base: { anyOf: ["stable"] } });
    expect(derived("Open PRs to `main`.")).toEqual({ form: "base-branch", base: { anyOf: ["main"] } });
    const banned = derived("Do not target `main`.");
    expect(banned).toEqual({ form: "base-branch", base: { noneOf: ["main"] } });
    expect(practiceFollows(banned, pull({ base: "main" }))).toBe(false);
    expect(practiceFollows(banned, pull({ base: "develop" }))).toBe(true);
    expect(derived("Do not target `3.x` or `4.x` branches.")).toEqual({ form: "base-branch", base: { noneOf: ["3.x", "4.x"] } });
    expect(derivePracticeCheck("Target `4.0` only for security fixes.")).toBeUndefined();
    expect(derivePracticeCheck("Target bug fixes to the maintained branch rather than `main`.")).toBeUndefined();
    expect(derivePracticeCheck("Use the `master` branch of `BlueBubblesApp/flutter` as the Flutter SDK.")).toBeUndefined();
    expect(derivePracticeCheck("Put the helper into `src/foo.ts`.")).toBeUndefined();
    expect(derivePracticeCheck("Send transport fixes to the release/0.9 branch.")).toBeUndefined();
  });

  it("reads a head-branch pattern or a prefix list, and skips a ban or a second constraint", () => {
    const prefixes = derived("Use a `feat/`, `fix/`, `docs/`, `refactor/`, `test/`, or `chore/` branch.");
    expect(prefixes).toEqual({ form: "head-branch", prefixes: ["feat/", "fix/", "docs/", "refactor/", "test/", "chore/"] });
    expect(practiceFollows(prefixes, pull({ head: "docs/readme" }))).toBe(true);
    expect(practiceFollows(prefixes, pull({ head: "release/1" }))).toBe(false);
    expect(derived("Name the branch `release/`.")).toEqual({ form: "head-branch", prefixes: ["release/"] });
    expect(derivePracticeCheck("Don't name branches `feat/` or `fix/`.")).toBeUndefined();
    expect(derivePracticeCheck("Branch from `main` and use a `feat/` or `fix/` branch.")).toBeUndefined();
    expect(derivePracticeCheck("Update files under `src/` on a branch.")).toBeUndefined();
    const words = derived("Name the contribution branch `<your name>/<feature or bug>/<short descriptor>`.");
    expect(practiceFollows(words, pull({ head: "ada/feature/search" }))).toBe(true);
    expect(practiceFollows(words, pull({ head: "ada/chore/search" }))).toBe(false);
  });

  it("reads Conventional Commits with the named types, or the usual types when none are named", () => {
    const named = derived("Use Conventional Commits with `feat`, `fix`, and `docs`.");
    expect(named).toEqual({ form: "commit-message", types: ["feat", "fix", "docs"] });
    expect(practiceFollows(named, pull({ commits: ["docs: note"] }))).toBe(true);
    expect(practiceFollows(named, pull({ commits: ["build: ci"] }))).toBe(false);
    const open = derived("Commit messages start with a conventional prefix.");
    expect(open.form).toBe("commit-message");
    expect(practiceFollows(open, pull({ commits: ["revert: oops"] }))).toBe(true);
    expect(practiceFollows(open, pull({ commits: ["wip"] }))).toBe(false);
    expect(derivePracticeCheck("Don't require Conventional Commits.")).toBeUndefined();
    expect(derivePracticeCheck("Target `main` and use Conventional Commits.")).toBeUndefined();
    expect(derivePracticeCheck("Target `main`. Use Conventional Commits.")).toBeUndefined();
  });

  it("reads a pull-request title pattern and skips a title rule with no pattern", () => {
    const bracket = derived("Use `[type]: Brief description` for PR titles.");
    expect(practiceFollows(bracket, pull({ title: "[fix]: Add a button" }))).toBe(true);
    expect(practiceFollows(bracket, pull({ title: "Add a button" }))).toBe(false);
    const icon = derived("Title a new icon `new icon: <name> (<versions>)`.");
    expect(practiceFollows(icon, pull({ title: "new icon: app (1.0)" }))).toBe(true);
    expect(practiceFollows(icon, pull({ title: "new icon: app" }))).toBe(false);
    expect(derivePracticeCheck("Prefix the PR title with the affected package or domain.")).toBeUndefined();
  });

  it("reads a changelog co-change only when both paths are named", () => {
    const fragment = derived("When `src/**` changes, add a changelog fragment under `.changelog/`.");
    expect(fragment).toMatchObject({ form: "co-change", when: "src/**", also: [".changelog/**"] });
    expect(practiceFollows(fragment, pull({ files: ["src/a.ts"] }))).toBe(false);
    expect(practiceFollows(fragment, pull({ files: ["src/a.ts", ".changelog/123.fix.md"] }))).toBe(true);
    expect(practiceFollows(fragment, pull({ files: ["README.md"] }))).toBeNull();
    const file = derived("When `migrations/**` changes, add a changelog entry to `CHANGELOG.md`.");
    expect(practiceFollows(file, pull({ files: ["migrations/001.sql", "CHANGELOG.md"] }))).toBe(true);
    expect(practiceFollows(file, pull({ files: ["migrations/001.sql"] }))).toBe(false);
    const kept = derived("When `src/**` changes, add a fragment under `.changelog/` and do not edit `CHANGELOG.md`.");
    expect(kept).toMatchObject({ form: "co-change", also: [".changelog/**"] });
    expect(derivePracticeCheck("Add a changelog entry for transport changes.")).toBeUndefined();
    expect(derivePracticeCheck("Do not edit `CHANGELOG.md`.")).toBeUndefined();
    expect(derivePracticeCheck("Put fragments for coordinated packages in the root `.changelog/`.")).toBeUndefined();
  });

  it("reads a named body heading and skips a body rule that names none", () => {
    const heading = derived("List modified packages in the Affected Packages section.");
    expect(heading).toEqual({ form: "pr-body-section", heading: "Affected Packages" });
    expect(practiceFollows(heading, pull({ body: "## Affected Packages\n\nAPI\n" }))).toBe(true);
    expect(practiceFollows(heading, pull({ body: "## Affected areas\n\nAPI\n" }))).toBe(false);
    const filled = derived("Fill in the `Test plan` section.");
    expect(filled).toEqual({ form: "pr-body-section", heading: "Test plan", filled: true });
    expect(practiceFollows(filled, pull({ body: "## Test plan\n<!-- empty -->\n" }))).toBe(false);
    expect(practiceFollows(filled, pull({ body: "## Test plan\n\nRun the suite.\n" }))).toBe(true);
    expect(derivePracticeCheck(body)).toBeUndefined();
    expect(derivePracticeCheck("Don't add an Affected Packages section.")).toBeUndefined();
  });

  it("does not call a model", () => {
    const source = readFileSync(new URL("../practice-derive.ts", import.meta.url), "utf8");
    expect(source).not.toMatch(/model-runner|from ["'].*\/(?:network|reply|stage-calls)\.js/u);
    expect(derivePracticeCheck(development)).not.toBeInstanceOf(Promise);
    expect(derivePracticeCheck(development)).toEqual(derivePracticeCheck(development));
  });
});

function routed(draft: Draft) {
  const proof: ProofResult = {
    cluster: draft.support, draft: draft.entry, pairs: [], claim: draft.entry.claim, reasons: [],
    quotes: draft.entry.clauses[0]!.quotes, scope: draft.entry.scope, when: draft.entry.when,
    notAlwaysFollowed: false, alternatives: [], failures: [],
  };
  const result = routeEntry(proof, { host: "github.com", slug: "acme/app" }, { id: "fixture", version: "fixture" });
  if ("dropped" in result) throw new Error(result.dropped);
  return result;
}

describe("checks on every route hand-in would show", () => {
  const paths = ["src/queue.ts"];
  const written = (text: string, check?: unknown) => parseNorms(JSON.stringify({ norms: [{
    text, kind: "api-design", scope: "repo", patternable: false, support: ["o1"], ...(check === undefined ? {} : { check }),
  }] }), [observation(1, { norm: text, quote: text, stated_as_rule: true })], [], new Map(), paths);

  it("keeps a valid writer check and does not replace an invalid one", () => {
    expect(written(development).drafts[0]?.entry.check).toEqual({ form: "base-branch", base: { anyOf: ["development"] } });
    expect(written(development, { form: "base-branch", base: { anyOf: ["main"] } }).drafts[0]?.entry.check)
      .toEqual({ form: "base-branch", base: { anyOf: ["main"] } });
    const invalid = written(development, { form: "label" });
    expect(invalid.drafts).toHaveLength(1);
    expect(invalid.drafts[0]?.entry.check).toBeUndefined();
    expect(routed(written(development).drafts[0]!).proposal.practice).toMatchObject({ verdict: "unchecked", form: "base-branch" });
  });

  it("scores a document rule that was not saved on the process route", () => {
    const doc = (text: string) => {
      const source = candidate(1, text, { kind: "doc", path: "CONTRIBUTING.md" });
      const parsed = parseDocs(JSON.stringify({ rules: [{ source: "CONTRIBUTING.md", text, quote: text, kind: "api-design", scope: "repo" }] }), [source], paths);
      expect(parsed.drops).toEqual({});
      return parsed.drafts[0]!;
    };
    const named = doc(branchName);
    expect(named.entry.route).toBe("code-rule");
    expect(named.entry.check?.form).toBe("head-branch");
    const proposal = routed(named).proposal;
    expect(proposal.anchors?.when ?? []).not.toContainEqual({ type: "hand-in", match: "structural", pattern: "hand-in" });
    expect(proposal.practice).toMatchObject({ verdict: "unchecked", form: "head-branch" });
    const base = doc(development);
    expect(base.entry.route).toBe("process-rule");
    expect(routed(base).proposal.practice).toEqual({
      verdict: "unchecked", form: "base-branch", check: { form: "base-branch", base: { anyOf: ["development"] } },
    });
  });

  it("scores a recent decision whose line names a branch, and leaves a code decision alone", () => {
    const until = "2026-05-10T00:00:00.000Z";
    const old = "2026-05-03T00:00:00.000Z";
    const source = { host: "github.com" as const, slug: "example/renderer" };
    const pull = (text: string): RecentPull => ({
      source: "closed", point: { id: "3", at: old }, paths: ["src/filter.ts"], title: "Discussion",
      texts: [{ at: old, cite: true, text, link: "https://github.com/example/renderer/pull/3", node: "team3" }],
    });
    const propose = (text: string) => {
      const input = recentInput([pull(text)], [], until);
      const id = [...input.sources.values()].find(item => item.cite)!.id;
      const item = parseRecent(JSON.stringify({ findings: [{ headline: "Branch names", why: "The team chose this shape.", kind: "ruled_out", evidence: [{ source: id, quote: text }], for_agent: text }] }), input.sources, () => false)?.decisions[0];
      expect(item?.kind).not.toBe("process");
      return recentProposal(item!, { source } as LearningPlan, { id: "fixture", version: "fixture" }, () => true).proposal;
    };
    expect(propose("Use a `feat/` or `fix/` branch.").practice).toEqual({
      verdict: "unchecked", form: "head-branch", check: { form: "head-branch", prefixes: ["feat/", "fix/"] },
    });
    expect(propose("Do not patch display filters here.").practice).toBeUndefined();
  });
});

describe("who hand-in would show", () => {
  it("uses the hand-in decision, so a code pattern stays off and a prose branch rule stays on", () => {
    expect(handInProcessRule({ learned: true, kind: "rule", oneLine: branchName, when: [] })).toBe(true);
    expect(handInProcessRule({ learned: true, kind: "rule", oneLine: development, when: [] })).toBe(true);
    expect(handInProcessRule({ learned: true, kind: "rule", oneLine: body, when: [] })).toBe(true);
    expect(handInProcessRule({ learned: true, kind: "rule", oneLine: branchName, when: [{ type: "anti" }] })).toBe(false);
    expect(handInProcessRule({ learned: true, kind: "rule", oneLine: branchName, when: [{ type: "anti" }, { type: "hand-in" }] })).toBe(true);
    expect(handInProcessRule({ learned: true, kind: "pitfall", oneLine: "Never commit the generated cache.", when: [] })).toBe(false);
    expect(handInProcessRule({ learned: true, kind: "rule", oneLine: "Pass `--local-engine` to select the engine variant.", when: [] })).toBe(false);
    expect(handInProcessRule({ learned: false, kind: "rule", oneLine: development, when: [{ type: "hand-in" }] })).toBe(false);
  });
});
