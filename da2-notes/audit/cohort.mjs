// Lock a broader diagnostic sample before running either arm. No final key,
// match labels, estimated scores or rule contents participate in selection.
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { SETS, scoredPrs, prRows } from "../nr/lib/sets.mjs";
import { git } from "./practice-lib.mjs";

const root = path.resolve(import.meta.dirname, "..");
const seed = "early-delivery-dev-v1";
const hash = value => createHash("sha256").update(seed + "/" + value).digest("hex");
const exclude = new Set(["bluebubbles/3045","click/3627","click/3820","devicon/2718","devicon/2730"]);
const env = { ...process.env, GIT_ALLOW_PROTOCOL: "file", GIT_NO_LAZY_FETCH: "1", GIT_TERMINAL_PROMPT: "0" };
const selected = [], omissions = [];
for (const set of ["dev","v5"]) {
  const { loadGradedRepo } = await import(set === "dev" ? "../dev/kit/score/grading-data.mjs" : "../v5run/kit/score/grading-data.mjs");
  for (const kit of Object.keys(SETS[set].kits)) {
    const store = path.join(root, "scratch/nr/git", set + "-" + kit + ".git");
    const prs = new Set(scoredPrs(set, kit));
    const counts = new Map(loadGradedRepo(kit).sessions.map(s => [s.pr,s.events.filter(e => e.ai === "nonAI").length]));
    const rows = prRows(set, kit).filter(r => prs.has(r.number) && counts.has(r.number) &&
      !exclude.has(kit + "/" + r.number) && r.files?.length && r.files.length <= 12 && r.mergedAt &&
      [r.baseSha,r.headSha].every(s => /^[0-9a-f]{40}$/u.test(s)))
      .map(r => ({ ...r, hash: hash(set + "/" + kit + "/" + r.number) })).sort((a,b) => a.hash.localeCompare(b.hash));
    const cases = [];
    for (const positive of [true,false]) {
      const row = rows.find(r => (counts.get(r.number) > 0) === positive);
      if (!row) { omissions.push({set,kit,positive,reason:"no eligible session"}); continue; }
      try {
        git(store,env,["cat-file","-e",row.headSha + "^{commit}"]);
        const stats = git(store,env,["ls-tree","-rl",row.baseSha]);
        const bytes = stats.split("\n").reduce((b,l) => b + Number(/^\d+ blob \w+\s+(\d+)\t/u.exec(l)?.[1] ?? 0),0);
        if (!bytes || bytes > 750 * 1024 * 1024) throw Error("outside scratch size bound");
        cases.push({pr:row.number,events:counts.get(row.number),files:row.files.length,bytes,hash:row.hash});
      } catch(e) { omissions.push({set,kit,positive,pr:row.number,reason:e.message}); }
    }
    if (Number.parseInt(hash(kit).slice(0,2),16) % 2) cases.reverse();
    if (cases.length) selected.push({set,kit,cases});
  }
}
const result = { seed,selected,omissions };
const output = path.join(import.meta.dirname, "cohort.json");
const body = JSON.stringify(result,null,2)+"\n";
if (!fs.existsSync(output)) fs.writeFileSync(output,body,{flag:"wx"});
if (fs.readFileSync(output,"utf8") !== body) throw Error("selection has drifted");
const rows = selected.flatMap(x => x.cases);
console.log({repos:selected.length,sessions:rows.length,events:rows.reduce((n,r)=>n+r.events,0),
  bothArmsMiB:Math.ceil(rows.reduce((n,r)=>n+r.bytes,0)*2/(1<<20)),omissions:omissions.length});
