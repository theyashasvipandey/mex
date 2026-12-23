// Independent parity check against the original items generator, pinned to the int build.
import { registerHooks } from "node:module";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import path from "node:path";
import fs from "node:fs";
import { gradedEntries } from "./evidence.mjs";
const root = path.resolve(import.meta.dirname, "..");
process.env.MEX_BUILD = path.join(root, "int");
process.env.MEX_BUILD_REV = "d8f90b4e6d59a8a1f32c940271bfb70be601350b";
const source = pathToFileURL(path.join(root, "int", "src") + path.sep);
registerHooks({
  resolve(s, ctx, next) {
    try { return next(s, ctx); }
    catch (err) {
      if (err.code !== "ERR_MODULE_NOT_FOUND" || !ctx.parentURL?.startsWith(source.href) ||
        !s.startsWith(".") || !s.endsWith(".js")) throw err;
      return next(new URL(s.slice(0, -3) + ".ts", ctx.parentURL).href, ctx);
    }
  }
});
let checked = 0;
for (const [sub, folder] of [["dev", "results-r5m"], ["v5run", "results-m"]]) {
  const { REPOS, NO_SOURCES } = await import("../" + sub + "/kit/score/lib.mjs");
  const { v4Learned } = await import("../" + sub + "/kit/score/items.mjs");
  const { verifyBuild } = await import("../" + sub + "/kit/score/product.mjs");
  verifyBuild();
  for (const kit of REPOS) {
    const file = path.join(root, sub, folder, kit, "entries.json");
    if (kit === NO_SOURCES && !fs.existsSync(file)) continue;
    const rows = JSON.parse(fs.readFileSync(file, "utf8"));
    const original = v4Learned(rows.map(({ mex, text }) => ({ mex, text })), "entries.json").items;
    const entries = gradedEntries(rows);
    assert.equal(entries.size, original.length);
    for (const i of original) {
      assert.equal(entries.get(i.id.slice(6))?.hash, i.hash, sub + "/" + kit + "/" + i.id);
      checked++;
    }
  }
}
console.log(checked + " learned text hashes match v4Learned in the two grading kits.");
