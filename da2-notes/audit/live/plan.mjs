// Data only. No runner imports, process launcher, credentials or network client.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

export const TASK_SHA = "252646b00a6e67065ed132a0580eddb7e4206bd689f40e3fd66b593267d01c51";
const sha = bytes => createHash("sha256").update(bytes).digest("hex");
const families = ["claude", "codex"];
const core = ["alone", "defaults", "learned"];
const policy = {
  alone:      { mex: false, defaults: false, learned: false, competitor: false },
  defaults:   { mex: true,  defaults: true,  learned: false, competitor: false },
  learned:    { mex: true,  defaults: true,  learned: true,  competitor: false },
  competitor: { mex: false, defaults: false, learned: false, competitor: true }
};

export function loadFrozen(bytes = readFileSync(new URL("../../ra/tasks.json", import.meta.url))) {
  if (sha(bytes) !== TASK_SHA) throw Error("Frozen v5 task digest mismatch");
  return JSON.parse(bytes);
}

function stratum(sources) {
  if (sources.includes("build")) return sources.includes("defaults") ? "mixed" : "learnedOnly";
  if (sources.includes("defaults")) return "defaultsOnly";
  if (sources.includes("base")) return "baseOnly";
  return "harm";
}

function describe(t) {
  // Preserve disagreement over the source of coverage. Both graders selected
  // each main objection, but their supporting items can differ.
  const byGrader = {};
  for (const family of families) {
    const supports = t.covers[family];
    const sources = [...new Set(supports.map(x => x.arm))].sort();
    if (sources.some(x => !["base", "defaults", "build"].includes(x)) ||
        (t.kind === "harm") !== !sources.length) throw Error("Invalid task coverage");
    byGrader[family] = { sources, stratum: stratum(sources),
      learnedRoutes: [...new Set(supports.filter(x => x.arm === "build").map(x => x.route))].sort() };
  }
  const union = [...new Set(Object.values(byGrader).flatMap(x => x.sources))];
  const input = JSON.stringify([t.title, t.body, t.issues]);
  if (input.includes(t.objection)) throw Error("Objection leaked into task input");
  return { task: t.id, repo: t.repo, pr: t.pr, base: t.base, inputDigest: sha(input),
    stratum: stratum(union), overlapsRepoInstructions: union.includes("base"), byGrader };
}

function counts(tasks) {
  const out = { defaultsOnly: 0, learnedOnly: 0, mixed: 0, baseOnly: 0, harm: 0 };
  for (const t of tasks) out[t.stratum]++;
  return out;
}

function exact(obj, required) {
  if (!obj || typeof obj !== "object" || Array.isArray(obj) ||
      Object.keys(obj).length !== required.length || required.some(k => !Object.hasOwn(obj,k)))
    throw Error("Expected exactly " + required.join(", "));
}

// A comparator is an optional scenario, not a claim that a matching live
// installation actually exists. Admission is by whole repo before outcomes.
function comparability(ref) {
  const fields = ["sameAgent", "sameInputAndBase", "sameToolAndTimeCaps",
    "sameHistoryCutoff", "isolatedNativeInstall", "measuredContext"];
  exact(ref, [...fields, "evidenceDigest"]);
  if (typeof ref.evidenceDigest !== "string" || !/^[a-f0-9]{64}$/u.test(ref.evidenceDigest) ||
      fields.some(k => typeof ref[k] !== "boolean")) throw Error("Bad comparability evidence");
  return fields.filter(k => !ref[k]);
}

function costs(sessions, quote) {
  const grading = sessions * families.length;
  const result = { sessions, blindGrades: grading, agentTurnCap: sessions * 40,
    sessionMinutesCap: sessions * 25, estimatedUSD: null, withinCap: null };
  if (quote === undefined) return result;
  const keys = ["sessionCents", "claudeGradeCents", "codexGradeCents", "fixedCents", "capCents"];
  exact(quote, keys);
  if (keys.some(k => !Number.isSafeInteger(quote[k]) || quote[k] < 0))
    throw Error("Use nonnegative whole cents");
  const cents = sessions * (quote.sessionCents + quote.claudeGradeCents + quote.codexGradeCents) + quote.fixedCents;
  if (!Number.isSafeInteger(cents)) throw Error("Quote overflow");
  return { ...result, estimatedUSD: cents / 100, withinCap: cents <= quote.capCents };
}

export function plan(scenario = {}) {
  if (!scenario || typeof scenario !== "object" || Array.isArray(scenario) ||
      Object.keys(scenario).some(k => !["comparator", "quote"].includes(k))) throw Error("Unknown scenario option");
  const { comparator = {}, quote } = scenario;
  const frozen = loadFrozen();
  const tasks = frozen.tasks.map(describe);
  const repos = [...new Set(tasks.map(t => t.repo))];
  if (!comparator || typeof comparator !== "object" || Array.isArray(comparator) ||
      Object.keys(comparator).some(r => !repos.includes(r))) throw Error("Unknown comparator repo");
  const eligibility = {};
  const blocks = [];
  for (const repo of repos) {
    const ref = comparator[repo];
    const missing = ref === undefined ? ["noEvidence"] : comparability(ref);
    eligibility[repo] = { missing, evidenceDigest: ref?.evidenceDigest ?? null };
    const arms = missing.length ? core : [...core, "competitor"];
    const offset = parseInt(sha(TASK_SHA + repo).slice(0, 8), 16) % arms.length;
    tasks.filter(t => t.repo === repo).forEach((t, i) => {
      const index = (offset + i) % arms.length;
      const sessions = [...arms.slice(index), ...arms.slice(0, index)].map(arm => {
        const id = sha([TASK_SHA, t.task, arm].join("/")).slice(0, 24);
        return { id, arm, gradeIds: families.map(f => sha(f + "/" + id).slice(0, 24)) };
      });
      blocks.push({ ...t, sessions });
    });
  }
  const sessions = blocks.reduce((n,t) => n + t.sessions.length, 0);
  const budget = costs(sessions, quote);
  const gates = ["proposal differs from the frozen two-arm protocol", "no live authorization",
    "host and sandbox have no current canary evidence", "build and store digests pending",
    "paired installation and restore checks pending", "second blind grader specification pending"];
  if (budget.withinCap === null) gates.push("costs unknown");
  if (budget.withinCap === false) gates.push("over scenario cap");
  return {
    mode: "offline proposal", executable: false, spendUSD: 0, frozen: { sha256: TASK_SHA,
      seed: frozen.seed, tasks: tasks.length, originalSessions: tasks.length * 2,
      originalBlindGrades: tasks.length * 2 },
    proposed: { host: "claude-code", model: "claude-sonnet-5-5", turns: 40, minutes: 25,
      graderFamilies: families, separateCodexHost: "deferred", arms: policy,
      comparisons: { total: ["learned", "alone"], incremental: ["learned", "defaults"],
        packageWithoutLearning: ["defaults", "alone"], matchedOnly: ["learned", "competitor"] },
      budget, quote: quote ?? null, maximumWithComparator: costs(tasks.length * 4, quote),
      eligibility, gates },
    strata: counts(tasks), byRepo: Object.fromEntries(repos.map(r => [r, counts(tasks.filter(t => t.repo === r))])),
    byGrader: Object.fromEntries(families.map(f => [f, counts(tasks.map(t => t.byGrader[f]))])),
    blocks
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.length && (args.length !== 2 || args[0] !== "--scenario"))
    throw Error("Offline only. Optional argument --scenario '<JSON>'");
  const scenario = args.length ? JSON.parse(args[1]) : {};
  console.log(JSON.stringify(plan(scenario), null, 2));
}
