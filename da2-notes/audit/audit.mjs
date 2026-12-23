import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { createInterface } from "node:readline";
import { cleanEarly, evidence, gradedEntries, scoreEvent } from "./evidence.mjs";

const root = path.resolve(import.meta.dirname, "..");
const read = file => JSON.parse(fs.readFileSync(file, "utf8"));
const sha = data => createHash("sha256").update(data).digest("hex");
const tag = process.argv[2] ?? "int";
if (!/^[a-zA-Z0-9_-]+$/u.test(tag) || process.argv.length > 3) throw Error("Usage: node audit/audit.mjs [tag]");
const run = path.join(root, "scratch", "nr", "run", tag);
const report = { tag, excluded: {}, repos: {}, totals: {}, records: [] };
const bump = (m, k, n = 1) => { m[k] = (m[k] ?? 0) + n; };
function add(to, map) {
  for (const [k, n] of Object.entries(map)) {
    if (typeof n === "number") bump(to, k, n);
    else if (n && typeof n === "object") add(to[k] ??= {}, n);
  }
}
const fresh = () => ({ replayed: 0, usable: 0, entries: 0, errors: {}, costs: {}, usableCosts: {}, occurrences: {}, families: {} });
const families = () => ({ events: 0, early: 0, simulatedFile: 0, late: 0, unknown: 0, omitted: 0, noCover: 0,
  unusable: 0, legacy: 0, missingPairs: 0, missingVisible: 0, missingEarly: 0, wrongEarly: 0, unknownWrongEarly: 0,
  cleanEarly: 0, unknownReasons: {}, lateFirst: {} });
function validSource(r, original) {
  return original && r.at === (original.mergedAt || original.closedAt || null) && r.base === original.baseSha &&
    r.head === original.headSha && r.files === (original.files ?? []).length &&
    r.fileInfo?.every((f, i) => f.rel === original.files[i]);
}
const readRows = async (dir, state, progress) => {
  const rows = new Map();
  const hash = createHash("sha256");
  const input = fs.createReadStream(path.join(dir, "dump.jsonl"));
  input.on("data", bytes => hash.update(bytes));
  for await (const line of createInterface({ input, crlfDelay: Infinity })) {
    const r = JSON.parse(line);
    if (r.set !== state.set || r.kit !== state.kit || r.v !== 2 || !Number.isSafeInteger(r.pr) || rows.has(r.pr))
      throw Error("mixed, duplicate or invalid replay row");
    rows.set(r.pr, r);
  }
  if (rows.size !== progress.total) throw Error("row count differs from progress");
  return { rows, dumpSha: hash.digest("hex") };
};
async function inspect(set, kit, name, modules) {
  const { lib, grading, packets } = modules;
  const dir = path.join(run, name);
  if (!fs.existsSync(path.join(dir, "state.json"))) throw Error("no run");
  const state = read(path.join(dir, "state.json")), p = read(path.join(dir, "progress.json"));
  if (state.version !== 2) throw Error("not version 2");
  if (p.done !== p.total || !Number.isSafeInteger(p.total) || p.total <= 0) throw Error("incomplete " + p.done + "/" + p.total);
  if (state.set !== set || state.kit !== kit || state.entries !== "cur" || state.setup?.rc !== 0) throw Error("incorrect setup");
  if (!/^[0-9a-f]{40}$/u.test(state.productRev) || !/^[0-9a-f]{64}$/u.test(state.hookSha) || state.hookSha !== state.hookSrcSha)
    throw Error("unverified build");
  const build = { productRev: state.productRev, hookSha: state.hookSha };
  if (report.build && JSON.stringify(build) !== JSON.stringify(report.build)) throw Error("mixed builds");
  const entryPath = path.join(root, set === "dev" ? "dev/results-r5m" : "v5run/results-m", kit, "entries.json");
  if (path.resolve(state.entriesFile) !== entryPath) throw Error("wrong entry set");
  const noSource = kit === lib.NO_SOURCES && !fs.existsSync(entryPath);
  const raw = noSource ? Buffer.from("[]") : fs.readFileSync(entryPath);
  const entries = gradedEntries(JSON.parse(raw));
  if (kit === lib.NO_SOURCES && (entries.size || state.install?.kept || state.install?.added?.length))
    throw Error("unexpected learned rules in no-source control");
  const { rows, dumpSha } = await readRows(dir, state, p);
  const repo = grading.loadGradedRepo(kit);
  const originals = new Map(read(path.join(lib.KEY, "data", "prs-" + kit + ".json")).map(r => [r.number, r]));
  const sessions = new Map(repo.sessions.map(s => [s.pr, s]));
  if ([...rows.keys()].some(pr => !sessions.has(pr))) throw Error("unknown PR");
  const summary = fresh(), details = [];
  summary.entries = entries.size;
  for (const f of lib.FAMILIES) summary.families[f] = families();
  for (const { pr, events } of sessions.values()) {
    const human = events.filter(e => e.ai === "nonAI");
    const r = rows.get(pr);
    if (!r && !human.length) continue;
    let ev;
    if (r) {
      summary.replayed++;
      ev = evidence(r, entries);
      if (!ev.reason && !validSource(r, originals.get(pr))) ev.reason = "inputMismatch";
      add(summary.costs, ev.cost);
      if (!ev.reason) {
        summary.usable++;
        add(summary.usableCosts, ev.cost);
        for (const occ of ev.occurrences) bump(summary.occurrences, occ.kind);
      }
    } else ev = { reason: "missingGradedPR" };
    if (ev.reason) bump(summary.errors, ev.reason);
    const detail = { name, pr, reason: ev.reason, costs: ev.cost, events: [] };
    for (const f of lib.FAMILIES) {
      const row = summary.families[f], grades = repo.families[f];
      for (const e of human) {
        const result = scoreEvent(ev, entries, grades, e.hash, packets.pairKey);
        result.cleanEarly = cleanEarly(result, entries, grades, human, packets.pairKey);
        row.cleanEarly += Number(result.cleanEarly);
        row.events++;
        row[result.status]++;
        row.legacy += Number(result.legacy);
        row.missingPairs += result.missing;
        row.missingVisible += result.missingVisible?.length ?? 0;
        if (result.missingVisible?.length) row.missingEarly += result.missingVisible.filter(id =>
          ev.occurrences.some(x => x.id === id && x.kind === "early")).length;
        if (result.status === "late") bump(row.lateFirst, result.hits.find(x => x.kind === "late").at.split(" ")[0]);
        if (result.status === "unknown") bump(row.unknownReasons, result.missingVisible.length ? "missingVisible" :
          ev.occurrences.some(x => x.kind === "unknownId") ? "unknownId" :
          result.hits.length ? "unverifiedText" : "missingInventoryOnly");
        detail.events.push({ family: f, event: e.id, ...result });
      }
      if (!ev.reason) {
        const hashes = new Set(ev.occurrences.filter(o => o.kind === "early").map(o => entries.get(o.id).hash));
        for (const hash of hashes) {
          const wrong = grades.wrong[hash]?.wrong;
          const crosses = human.map(e => grades.covers[packets.pairKey(hash, e.hash)]?.x);
          if (wrong === 1 || crosses.includes(1)) row.wrongEarly++;
          else if (wrong !== 0 || crosses.some(x => x !== 0)) row.unknownWrongEarly++;
        }
      }
    }
    if (!ev.reason) detail.occurrences = ev.occurrences;
    details.push(detail);
  }
  report.build ??= build;
  report.records.push(...details);
  report.repos[name] = { ...summary, dumpSha, entriesSha: noSource ? null : sha(raw), gradingDigest: repo.digest };
  add(report.totals[set] ??= fresh(), summary);
  add(report.totals.all ??= fresh(), summary);
}
for (const [set, sub] of [["dev", "dev"], ["v5", "v5run"]]) {
  const lib = await import("../" + sub + "/kit/score/lib.mjs");
  const grading = await import("../" + sub + "/kit/score/grading-data.mjs");
  const packets = await import("../" + sub + "/kit/score/packets.mjs");
  for (const kit of lib.REPOS) {
    const name = set + "-" + kit;
    try { await inspect(set, kit, name, { lib, grading, packets }); }
    catch (e) { report.excluded[name] = e.message; }
  }
}
const filename = path.join(import.meta.dirname, tag + ".json");
fs.writeFileSync(filename, JSON.stringify(report, null, 2) + "\n");
console.log("Hook text before edits on completed v2 runs only. No inference about behavior.");
console.table(Object.fromEntries(Object.entries({ ...report.repos, ...report.totals }).map(([name, s]) => {
  const counts = f => ["early", "simulatedFile", "late", "unknown", "omitted", "noCover", "unusable", "legacy", "events"].map(k => f[k]).join("/");
  return [name, { sessions: s.usable + "/" + s.replayed, claude: counts(s.families.claude), codex: counts(s.families.codex) }];
})));
console.log("Each grader: early / file model / late / unknown / omitted / no cover / unusable / legacy hits / events");
console.log("Exclusions", report.excluded);
console.log("Details", filename);
if (!report.totals.all || Object.keys(report.excluded).length || Object.keys(report.totals.all.errors).length ||
    Object.values(report.totals.all.families).some(r => r.missingPairs || r.unknownWrongEarly)) process.exitCode = 2;
