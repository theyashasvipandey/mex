// Build private practice review queues from complete paired runs. Never call a
// grader or read a held-out key. Source quotes stay out of coverage decisions.
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
import { SETS } from "../nr/lib/sets.mjs";
import { gradedEntries } from "./evidence.mjs";
import { paired } from "./paired.mjs";

const hash = value => createHash("sha256").update(value).digest("hex");
const id = (...parts) => hash(JSON.stringify(parts)).slice(0,24);
const valid = value => value === 1 || value === 0;
const disputed = (a,b) => !valid(a) || !valid(b) || a !== b;
const sorted = map => [...map.values()].sort((a,b) => a.id.localeCompare(b.id));

export function queues() {
  const coverage = new Map(), truth = new Map(), links = new Map();
  function add({ kit, pr, grade, event, item, source, arm, kind }) {
    if (!["early","late"].includes(kind)) return;
    if (!item?.claim || !item.hash || !source) throw Error("missing entry");
    const [a,b] = grade;
    const text = item.claim;
    const fact = id("fact",kit,item.hash,source.ref,source.quote);
    const task = event && id("coverage",kit,event.hash,item.hash);
    if (disputed(a.wrong,b.wrong)) {
      truth.set(fact, {id:fact, text, source:source.ref, quote:source.quote ?? null});
    }
    if (task && (disputed(a.c,b.c) || disputed(a.x,b.x))) {
      coverage.set(task, {id:task, text, objection:event.block});
    }
    const record = (key,type) => {
      const row = links.get(key) ?? {id:key, type, kit, entry:item.id, observations:[]};
      const obs = {pr, arm, kind, event:type === "coverage" ? event.id : undefined, grades:grade};
      if (!row.observations.some(x => x.pr === pr && x.arm === arm && x.kind === kind && x.event === obs.event)) {
        row.observations.push(obs);
      }
      links.set(key,row);
    };
    if (truth.has(fact)) record(fact,"truth");
    if (coverage.has(task)) record(task,"coverage");
  }
  return { add, result:() => ({coverage:sorted(coverage),truth:sorted(truth),links:sorted(links)}) };
}

async function fromPractice(filename) {
  if (!/^review-[a-f0-9]{10}\.json$/u.test(filename)) throw Error("expected a private practice review filename");
  const rows = JSON.parse(fs.readFileSync(path.join(import.meta.dirname,filename)));
  paired(rows); // refuse mixed builds, missing arms or different objection lists
  const q = queues();
  const cache = new Map();
  for (const {tag,metrics,occurrences,details,build} of rows) {
    const {kit,pr,arm} = metrics;
    if (!/^[a-z0-9-]{1,32}$/iu.test(tag)) throw Error("invalid practice tag");
    if (!Number.isSafeInteger(pr)) throw Error("invalid PR");
    const trace = JSON.parse(fs.readFileSync(path.join(import.meta.dirname,"practice",tag,pr+"-"+arm,"trace.json")));
    const { set } = trace;
    if (!["dev","v5"].includes(set) || !Object.hasOwn(SETS[set].kits,kit)
      || trace.arm !== arm || trace.pr !== pr || trace.kit !== kit || trace.productRev !== build.rev
      || trace.hookSha !== build.hook || trace.cliSha !== build.cli) throw Error("wrong practice trace");
    if (!cache.has(kit)) {
      const dir = set === "dev" ? "dev" : "v5run";
      const { loadGradedRepo } = await import("../"+dir+"/kit/score/grading-data.mjs");
      const { pairKey } = await import("../"+dir+"/kit/score/packets.mjs");
      const file = path.join(SETS[set].entries.cur,kit,"entries.json");
      const bytes = fs.readFileSync(file);
      const entries = JSON.parse(bytes);
      const sources = new Map(entries.map(row => [row.mex.id,row.mex.source]));
      cache.set(kit,{grades:loadGradedRepo(kit),items:gradedEntries(entries),sources,pairKey,digest:hash(bytes)});
    }
    const {grades,items,sources,pairKey,digest} = cache.get(kit);
    const events = grades.sessions.find(s => s.pr === pr).events.filter(e=>e.ai === "nonAI");
    if (trace.entriesSha !== digest || events.length !== metrics.events
      || events.some(e => !details.claude.outcomes.some(o => o.event === e.id))) throw Error("changed practice inventory");
    for (const {id:entry,kind} of occurrences) {
      if (!["early","late"].includes(kind)) continue;
      const item = items.get(entry);
      if (!item) throw Error("unidentified visible text");
      for (const event of events.length ? events : [null]) {
        const grade = ["claude","codex"].map(family => {
          const g = grades.families[family];
          const pair = event && g.covers[pairKey(item.hash,event.hash)];
          return {wrong:g.wrong[item.hash]?.wrong, c:pair?.c, x:pair?.x};
        });
        q.add({kit,pr,event,grade,arm,item,kind,source:sources.get(entry)});
      }
    }
  }
  const data = q.result();
  const stamp = id(filename,data);
  const dest = path.join(import.meta.dirname,"blind-"+stamp);
  fs.mkdirSync(dest);
  for (const [name,values] of Object.entries(data)) {
    fs.writeFileSync(path.join(dest,name+".json"),JSON.stringify(values,null,2)+"\n",{flag:"wx"});
  }
  const lineage = [...cache].map(([kit,{grades,digest}]) => ({kit,entries:digest,grades:grades.digest}));
  fs.writeFileSync(path.join(dest,"lineage.json"),JSON.stringify({filename,sha:hash(JSON.stringify(rows)),lineage},null,2)+"\n",{flag:"wx"});
  console.log(dest,data.coverage.length,"coverage",data.truth.length,"truth");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await fromPractice(process.argv[2]);
