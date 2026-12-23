// Re-evaluate saved raw v3 replies. No Git, product, checkout writes, or agent invocation.
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { decode } from "./practice-lib.mjs";
import { cleanEarly, evidence, gradedEntries, scoreEvent } from "./evidence.mjs";
import { idsIn } from "../nr/lib/driver.mjs";
import { tokens } from "./evidence.mjs";
import { SETS } from "../nr/lib/sets.mjs";

const tags = process.argv.slice(2);
if (!tags.length || tags.some(t => !/^[a-zA-Z0-9_-]{1,32}$/u.test(t))) throw Error("Usage: node audit/review.mjs tag [tag...]");
const results = [];
const read = p => JSON.parse(fs.readFileSync(p));
const digest = bytes => createHash("sha256").update(bytes).digest("hex");
const buildIds = new Map();
let previous = null;
async function rescore(r) {
  if (r.v !== 3 || !["dev", "v5"].includes(r.set) || !Object.hasOwn(SETS[r.set].kits, r.kit)) throw Error("wrong practice kit");
  const key = r.set + "-" + r.kit;
  if (previous?.key !== key) {
    const dir = r.set === "dev" ? "dev" : "v5run";
    const { loadGradedRepo } = await import("../" + dir + "/kit/score/grading-data.mjs");
    const { pairKey } = await import("../" + dir + "/kit/score/packets.mjs");
    const file = path.join(SETS[r.set].entries.cur, r.kit, "entries.json");
    const raw = fs.existsSync(file) ? fs.readFileSync(file) : null;
    if (!raw && r.kit !== "solace-nisshi") throw Error("missing entries");
    previous = { key, pairKey, grades: loadGradedRepo(r.kit), items: gradedEntries(raw ? JSON.parse(raw) : []), sha: raw ? digest(raw) : null };
  }
  const { pairKey, grades, items, sha } = previous;
  if (r.entriesSha !== sha) throw Error("entry digest mismatch");
  r.trace = r.trace.map(c => ({ ...c, ...decode(c.raw, c.event) }));
  r.text = r.trace.filter(c => c.text).map(c => ({ at: c.tag, text: c.text }));
  r.delivered = r.text.flatMap(c => Object.entries(idsIn(c.text).full).map(([id, body]) => ({ id, at: c.at, tokens: tokens(body) })));
  const ev = evidence(r, items);
  if (ev.reason) throw Error(ev.reason);
  const events = grades.sessions.find(s => s.pr === r.pr).events.filter(e => e.ai === "nonAI");
  const count = kind => ev.occurrences.filter(x => x.kind === kind).length;
  const metrics = { kit: r.kit, pr: r.pr, arm: r.arm, early: count("early"), late: count("late"),
    changed: count("claimOnly") + count("differentText"), pointer: count("pointer"), denied: r.denials.length,
    hookTokens: ev.cost.hookTokens, fileTokens: ev.cost.fileTokens, ms: r.hookMs, events: events.length };
  const details = {};
  for (const [family, grade] of Object.entries(grades.families)) {
    const outcomes = events.map(e => ({ event: e.id, ...scoreEvent(ev, items, grade, e.hash, pairKey) }));
    const early = new Set(ev.occurrences.filter(x => x.kind === "early").map(x => items.get(x.id).hash));
    let wrong = 0, unknown = 0;
    for (const hash of early) {
      const a = grade.wrong[hash]?.wrong;
      const b = events.map(e => grade.covers[pairKey(hash, e.hash)]?.x);
      if (a === 1 || b.includes(1)) wrong++;
      else if (a !== 0 || b.some(x => x !== 0)) unknown++;
    }
    for (const outcome of outcomes) outcome.cleanEarly = cleanEarly(outcome, items, grade, events, pairKey);
    details[family] = { outcomes, wrong, unknown };
    metrics[family] = outcomes.filter(x => x.status === "early").length + "/" +
      outcomes.filter(x => x.cleanEarly).length + "/" + outcomes.filter(x => x.status === "late").length + "/" +
      outcomes.reduce((n,x) => n + x.missingVisible.length,0);
  }
  return { metrics, details, occurrences: ev.occurrences, build: { rev: r.productRev, hook: r.hookSha, cli: r.cliSha } };
}

for (const tag of tags) {
  const dir = path.join(import.meta.dirname, "practice", tag);
  const rows = read(path.join(dir, "summary.json"));
  for (const pr of new Set(rows.map(x => x.pr))) {
    try {
      if (!Number.isSafeInteger(pr)) throw Error("invalid PR number");
      const pair = ["int","candidate"].map(arm => {
        const m = rows.find(x => x.arm === arm && x.pr === pr);
        if (!m || m.reason) throw Error(m?.reason ?? "unpaired row");
        const r = read(path.join(dir, pr + "-" + arm, "trace.json"));
        if (r.arm !== arm || r.pr !== pr) throw Error("mismatched PR");
        const build = [r.productRev,r.hookSha,r.cliSha].join("/");
        if (buildIds.has(arm) && buildIds.get(arm) !== build) throw Error("mixed " + arm + " builds");
        buildIds.set(arm,build);
        return r;
      });
      for (const k of ["set","kit","base","head","at","files","entriesSha","fileInfo"]) {
        if (JSON.stringify(pair[0][k]) !== JSON.stringify(pair[1][k])) throw Error("mismatched " + k);
      }
      const left = await rescore(pair[0]), right = await rescore(pair[1]);
      results.push({ tag, ...left }, { tag, ...right });
    } catch (err) {
      console.error(tag, pr, err.message);
      process.exitCode = 2;
    }
  }
}
console.table(results.map(x => x.metrics));
console.log("Grader columns show early matching objections / clean early / late only / missing visible pairs.");
const filename = path.join(import.meta.dirname, "review-" + digest(tags.join("/")).slice(0,10) + ".json");
fs.writeFileSync(filename, JSON.stringify(results, null, 2) + "\n");
console.log(filename);
