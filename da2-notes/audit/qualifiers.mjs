// Development exports only. A possible change in strength is a reason to
// inspect the cited source. Do not use a keyword hit as an automatic verdict.
import fs from "node:fs";
import path from "node:path";
import { SETS } from "../nr/lib/sets.mjs";
const soft = /\b(?:prefer|ideally|usually|generally|in general|typically|where possible|if possible|whenever possible|when possible|normally|recommend|consider)\b/iu;
const firm = /\b(?:always|never|do not|don't|must|forbid|forbidden|required|only)\b/iu;
let total = 0;
const flags = [];
for (const tag of ["dev","v5"]) for (const kit of Object.keys(SETS[tag].kits)) {
  const file = path.join(SETS[tag].entries.cur,kit,"entries.json");
  if (!fs.existsSync(file)) {
    if (kit === "solace-nisshi") continue;
    throw Error("missing inventory "+kit);
  }
  for (const {mex:m} of JSON.parse(fs.readFileSync(file))) {
    total++;
    const q = m.source.quote ?? "", claim = m.one_line ?? "";
    if (soft.test(q) && !soft.test(claim)) flags.push({tag,kit,id:m.id,marker:q.match(soft)[0],firm:firm.test(claim),
      triggers:(m.when ?? []).map(x=>x.type)});
  }
}
console.log(JSON.stringify({total,possible:flags.length,firm:flags.filter(x=>x.firm).length,
  triggered:flags.filter(x=>x.triggers.length).length,flags},null,2));
