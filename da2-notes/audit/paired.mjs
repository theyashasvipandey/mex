// Aggregate only the raw-channel reviewer output. Never silently trim one
// arm, impute a missing grade, or resample individual events as independent.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const graders = ["claude", "codex"];
const count = (rows, key) => rows.reduce((s, r) => s + r[key], 0);
const delta = (rows,key) => count(rows.map(r => r.candidate), key) - count(rows.map(r => r.int), key);

function classify(outcome) {
  if (outcome.cleanEarly) return "earlyClean";
  if (outcome.status === "early") return "earlyUnconfirmedOrWrong";
  if (outcome.status === "omitted") {
    if (outcome.hits.some(h => h.kind === "pointer")) return "pointerOnly";
    if (outcome.hits.length) return "withdrawn";
    return "noObservedDelivery";
  }
  return outcome.status;
}

function arm(row) {
  const { metrics: m, details } = row;
  const result = { events:m.events, hookTokens:m.hookTokens, fileTokens:m.fileTokens,
    ms:m.ms, early:m.early, late:m.late, changed:m.changed, pointer:m.pointer, denied:m.denied };
  for (const name of graders) {
    const { outcomes, wrong, unknown } = details[name];
    const ids = new Set(outcomes.map(x => x.event));
    if (ids.size !== m.events || outcomes.length !== m.events || ids.has(undefined)) throw Error("bad objection count");
    result[name + "Clean"] = outcomes.filter(x => x.cleanEarly).length;
    result[name + "Wrong"] = wrong;
    result[name + "UnknownWrong"] = unknown;
    result[name + "Missing"] = outcomes.reduce((s,x) => s+x.missingVisible.length,0);
  }
  if (!Object.values(result).every(n => Number.isFinite(n) && n >= 0)) throw Error("invalid metrics");
  return result;
}

export function paired(rows, manifest) {
  const ids = new Map(), versions = new Map(), events = [];
  const planned = manifest && new Map(manifest.selected.flatMap(g => g.cases.map(c => [g.kit + "/" + c.pr,c.events])));
  for (const r of rows) {
    const {kit,pr,arm:who} = r.metrics;
    if (!["int","candidate"].includes(who)) throw Error("bad arm");
    const key = kit + "/" + pr;
    if (planned && planned.get(key) !== r.metrics.events) throw Error("outside plan " + key);
    const v = [r.build.rev,r.build.hook,r.build.cli];
    if (!v.every(Boolean) || versions.has(who) && versions.get(who) !== v.join("/")) throw Error("mixed builds");
    versions.set(who,v.join("/"));
    const group = ids.get(key) ?? {kit,pr,tag:r.tag};
    if (group[who] || r.tag !== group.tag) throw Error("inconsistent pair");
    group[who] = arm(r);
    group[who+"Details"] = r.details;
    ids.set(key,group);
  }
  const pairs = [...ids.values()];
  if (!pairs.length) throw Error("no pairs");
  for (const g of pairs) {
    if (!g.int || !g.candidate) throw Error("missing arm");
    let universe;
    for (const name of graders) for (const who of ["int","candidate"]) {
      const outcomes = g[who+"Details"][name].outcomes;
      const key = JSON.stringify(outcomes.map(x => x.event).sort());
      if (universe && key !== universe) throw Error("different objections");
      universe = key;
      for (const o of outcomes) events.push({ kit:g.kit, pr:g.pr, arm:who, grader:name, event:o.event,
        diagnosis:classify(o), matches:o.hits, availableIds:o.ids, missingVisible:o.missingVisible,
        trace:"practice/" + g.tag + "/" + g.pr + "-" + who + "/trace.json" });
    }
    delete g.intDetails;
    delete g.candidateDetails;
  }
  const missingPairs = planned ? [...planned.keys()].filter(id => !ids.has(id)) : [];
  const byRepo = new Map();
  for (const p of pairs) {
    if (!byRepo.has(p.kit)) byRepo.set(p.kit,[]);
    byRepo.get(p.kit).push(p);
  }
  const totals = {};
  for (const side of ["int","candidate"]) totals[side] = Object.fromEntries(Object.keys(pairs[0][side])
    .map(k => [k,count(pairs.map(p => p[side]),k)]));
  const effects = {};
  for (const key of ["claudeClean","codexClean","claudeWrong","codexWrong","hookTokens"]) {
    const repoDeltas = [...byRepo].map(([kit,rows]) => ({kit,change:delta(rows,key),n:rows.length}));
    const change = delta(pairs,key);
    const without = repoDeltas.filter(r => r.n < pairs.length)
      .map(r => ({omit:r.kit,perSession:(change-r.change)/(pairs.length-r.n)}));
    // Descriptive sensitivity only. This is a development sample with incomplete grading.
    let seed = 1729;
    const values = [];
    if (repoDeltas.length > 1) for (let i=0;i<10000;i++) {
      let sum = 0, n = 0;
      for (let j=0;j<repoDeltas.length;j++) {
        seed = (Math.imul(seed,1664525)+1013904223) >>> 0;
        const r = repoDeltas[Math.floor(seed / 4294967296 * repoDeltas.length)];
        sum += r.change; n += r.n;
      }
      values.push(sum/n);
    }
    values.sort((a,b)=>a-b);
    effects[key] = {change,perSession:change/pairs.length,repoDeltas,without,
      resampled95:values.length ? [values[249],values[9749]] : null};
  }
  return { versions:Object.fromEntries(versions),missingPairs,selectionOmissions:manifest?.omissions ?? [],
    sessions:pairs.length,repos:byRepo.size,totals,effects,pairs,events };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [, ,file,plan] = process.argv;
  if (!/^review-[0-9a-f]{10}\.json$/u.test(file) || plan && plan !== "cohort") throw Error("review filename [cohort]");
  const load = name => JSON.parse(fs.readFileSync(path.join(import.meta.dirname,name),"utf8"));
  const summary = paired(load(file),plan && load("cohort.json"));
  const dst = path.join(import.meta.dirname,file.replace("review-","paired-"));
  fs.writeFileSync(dst,JSON.stringify(summary,null,2)+"\n");
  console.log(dst,summary.sessions,summary.repos,summary.totals);
  if (summary.missingPairs.length) process.exitCode = 2;
}
