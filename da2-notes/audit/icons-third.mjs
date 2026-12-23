// Small paired practice run. Never resumes a directory, never changes another checkout.
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { parseArgs } from "node:util";
import { DatabaseSync } from "node:sqlite";
import { SETS, sessionDate, prRows, scoredPrs } from "../nr/lib/sets.mjs";
import { runDirs, installHome, setupCheckout, checkoutRow, refreshAtBase, setClock, DEFAULT_HOOK } from "../nr/lib/state.mjs";
import { privateEnv, localFiles, summary, fileIn, git } from "./practice-lib.mjs";
import { session } from "./practice-driver.mjs";
import { evidence, gradedEntries, scoreEvent } from "./evidence.mjs";

const root = path.resolve(import.meta.dirname, "..");
const { values: opts } = parseArgs({ options: Object.fromEntries(["set","kit","prs","product","hook","tag"].map(k => [k, { type: "string" }])) });
const { set, kit, tag } = opts;
const S = SETS[set];
if (!["dev", "v5"].includes(set) || !Object.hasOwn(S.kits, kit) || !/^[a-z0-9-]+$/u.test(kit) ||
    !/^[1-9]\d*(,[1-9]\d*)*$/u.test(opts.prs ?? "") || !/^[a-zA-Z0-9_-]{1,32}$/u.test(tag ?? "") || !opts.product || !opts.hook)
  throw Error("Required: --set dev|v5 --kit name --prs 1,2 --product join --hook scratch/join/hook.exe --tag unique");
const read = f => JSON.parse(fs.readFileSync(f, "utf8"));
const sha = f => createHash("sha256").update(fs.readFileSync(f)).digest("hex");
function workspace(p) {
  const dest = fs.realpathSync(path.resolve(root, p));
  const rel = path.relative(root, dest);
  if (!rel || rel.startsWith("..") || path.isAbsolute(rel)) throw Error("outside workspace");
  return dest;
}
const arms = { int: { product: workspace("int"), hook: workspace(DEFAULT_HOOK) },
  candidate: { product: workspace(opts.product), hook: workspace(opts.hook) } };
for (const { product, hook } of Object.values(arms)) {
  if (!fs.existsSync(path.join(product, "dist/cli.js")) || !fs.statSync(hook).isFile() || !hook.endsWith(".exe")) throw Error("missing build");
}
const ids = opts.prs.split(",").map(Number), selected = new Set(scoredPrs(set, kit));
const rows = new Map(prRows(set, kit).map(x => [x.number, x]));
if (ids.length > 20 || new Set(ids).size !== ids.length || ids.some(id => !rows.has(id) || !selected.has(id))) throw Error("require 1..20 unique scored PRs");
const folder = set === "dev" ? "dev" : "v5run";
const { loadGradedRepo } = await import("../" + folder + "/kit/score/grading-data.mjs");
const { pairKey } = await import("../" + folder + "/kit/score/packets.mjs");
const grades = loadGradedRepo(kit);
if(set!=="dev" || kit!=="devicon" || !/^ref46-(original|claude|codex)$/u.test(tag))throw Error("invalid arm")
const armName=tag.split("-")[1]
const ref=read(path.join(import.meta.dirname,"third/refill.json"))
if(!ref.arms.includes(armName)||JSON.stringify(ids)!==JSON.stringify(ref.selected))throw Error("unexpected sample")
const entriesFile=path.join(import.meta.dirname,"third/icons-"+armName+".json")
const entries = gradedEntries(kit === "solace-nisshi" && !fs.existsSync(entriesFile) ? [] : read(entriesFile));
const runFile = path.join(S.entries.cur, kit, "run.json");
const recentExpires = fs.existsSync(runFile) ? read(runFile).recentExpires ?? null : null;
if ([...entries.keys()].some(id => !/^mx_[a-z0-9]{6,64}$/u.test(id))) throw Error("bad note id");
const parent = path.join(import.meta.dirname, "practice");
if (!fs.existsSync(parent)) fs.mkdirSync(parent);
if (!fs.lstatSync(parent).isDirectory() || path.relative(parent, fs.realpathSync(parent))) throw Error("invalid scratch directory");
const run = path.join(parent, tag);
fs.mkdirSync(run);
console.log("Saving diagnostic evidence to " + run);
const store = path.join(root, "scratch/nr/git", set + "-" + kit + ".git");
const save = (dir, name, obj) => fs.writeFileSync(path.join(dir, name), JSON.stringify(obj, null, 2) + "\n", { flag: "wx" });
const manifests = [];
function copySeed(dir, ws) {
  // Only private copies of DB/WAL. Never open the original database or inherit launchers, paths or symlinks.
  const seed = path.join(dir, "seed"), dest = path.join(seed, ".mex");
  fs.mkdirSync(dest, { recursive: true });
  for (const name of ["record.db", "record.db-wal"]) {
    const src = path.join(S.homes, kit, ".mex", name);
    if (name === "record.db" || fs.existsSync(src)) fs.copyFileSync(src, path.join(dest, name), fs.constants.COPYFILE_EXCL);
  }
  const db = new DatabaseSync(path.join(dest, "record.db"));
  try {
    const projects = db.prepare("select distinct project_id from checkouts").all();
    if (projects.length !== 1 || !/^[gf]-[a-f0-9]{24}$/u.test(projects[0].project_id)) throw Error("bad seed identity");
    db.exec("DELETE FROM installs; DELETE FROM checkouts; DELETE FROM usage_files;");
    db.prepare("UPDATE projects SET root_path=?").run(ws);
    db.prepare("INSERT INTO checkouts(project_id,path) VALUES (?,?)").run(projects[0].project_id, ws.toLowerCase());
  } finally { db.close(); }
  return seed;
}
async function runArm(arm, row) {
  const { product, hook } = arms[arm];
  const dir = path.join(run, row.number + "-" + arm);
  fs.mkdirSync(dir);
  const d = runDirs(dir), ws = path.join(dir, "repo");
  const env = privateEnv(d, hook, path.resolve(DEFAULT_HOOK, "../../.."));
  const files = localFiles(ws, env, store, row);
  for (const name of [".claude/settings.json", ".claude/settings.local.json", ".codex/config.toml"]) {
    if (fs.existsSync(fileIn(ws, name))) throw Error("project agent settings present, skipping");
  }
  const seed = copySeed(dir, ws);
  if (fs.existsSync(d.home) || path.dirname(d.home) !== dir) throw Error("expected fresh private home");
  const install = await installHome({ src: seed, dest: d.home, entriesFile, product });
  const setup = setupCheckout({ product, env, checkout: ws });
  const registered = checkoutRow(d.home, ws);
  if (setup.setup.rc !== 0 || !setup.native || registered?.project_id !== install.project)
    throw Error("setup failed or project mismatch " + JSON.stringify({ code: setup.setup.rc, native: setup.native, registered, expected: install.project, err: setup.setup.err.slice(-300) }));
  const config = read(path.join(d.claude, "settings.json"));
  const actual = fileIn(d.home, ".mex/bin/mex-hook.exe");
  if (config.hooks.SessionStart[0].hooks[0].command.toLowerCase() !== actual.toLowerCase() ||
      path.relative(actual, fs.realpathSync(actual))) throw Error("setup hook path outside private home");
  if (sha(actual) !== sha(hook)) fs.copyFileSync(hook, actual);
  if (sha(actual) !== sha(hook)) throw Error("installed binary mismatch");
  const clock = setClock({ home: d.home, sessionDate: sessionDate(row), recentExpires });
  const refresh = refreshAtBase({ product, hook: actual, env, checkout: ws, projectId: registered.project_id });
  if (Object.values(refresh).some(s => s.rc !== 0)) throw Error("failed refresh " + JSON.stringify(refresh).slice(-600));
  for (const f of files) {
    const p = fileIn(ws, f.rel);
    if (f.before ? !fs.readFileSync(p).equals(f.before) : fs.existsSync(p)) throw Error("setup changed PR target " + f.rel);
  }
  const out = session({ hook: actual, env, ws, sid: "audit-" + kit + "-" + row.number, prompt: row.title,
    files, transcriptDir: d.tmp, commitMessage: row.title,
    logCall: call => fs.appendFileSync(path.join(dir, "calls.jsonl"), JSON.stringify(call) + "\n") });
  const rec = { v: 3, arm, set, kit, pr: row.number, base: row.baseSha, head: row.headSha, at: sessionDate(row), clock,
    product, productRev: git(product, env, ["rev-parse", "HEAD"]), cliSha: sha(path.join(product, "dist/cli.js")),
    hookSha: sha(actual), entriesSha: entries.size ? sha(entriesFile) : null, install, setup: setup.hooks,
    refresh, files: files.length, headMissing: 0, skipped: [], fileInfo: files.map(f => ({ rel: f.rel, b: f.before?.length ?? null, a: f.after?.length ?? null })),
    ...summary(out, ws) };
  const ev = evidence(rec, entries);
  const events = grades.sessions.find(x => x.pr === row.number).events.filter(e => e.ai === "nonAI");
  const result = { arm, pr: row.number, reason: ev.reason, hookTokens: ev.cost.hookTokens, fileTokens: ev.cost.fileTokens, hookMs: rec.hookMs,
    early: ev.occurrences.filter(x => x.kind === "early").length, late: ev.occurrences.filter(x => x.kind === "late").length,
    pointers: ev.occurrences.filter(x => x.kind === "pointer").length, denied: rec.denials.length, objections: events.length };
  const scores = {};
  for (const [family, grade] of Object.entries(grades.families)) {
    scores[family] = events.map(e => ({ event: e.id, ...scoreEvent(ev, entries, grade, e.hash, pairKey) }));
    result[family] = scores[family].map(x => x.status).join(",") || "ungraded";
  }
  save(dir, "trace.json", { ...rec, evidence: { ...ev, legacy: [...ev.legacy] }, scores });
  return result;
}
for (const [i, id] of ids.entries()) {
  for (const arm of (["candidate"])) {
    console.log("Running", arm, kit, id);
    try { manifests.push(await runArm(arm, rows.get(id))); }
    catch (e) { console.error(e.message); manifests.push({ arm, pr: id, reason: e.message }); }
  }
}
save(run, "summary.json", manifests);
console.table(manifests);
if (manifests.some(r => r.reason)) process.exitCode = 2;


