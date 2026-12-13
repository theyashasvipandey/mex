import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, it } from "vitest";
import type { Proposal } from "../../knowledge/gate.js";
import { withCommandEvidence, withGuideEvidence } from "../instruction-evidence.js";

function rule(text: string): Proposal {
  return { producer: "learn-deeper", kind: "rule", text, oneLine: text, model: "none",
    anchors: { scope: ["src/**"] }, source: { type: "docs", ref: "CONTRIBUTING.md" } };
}

it("binds only direct instructions to read a file in the pinned tree", () => {
  const exists = (path: string) => path === "guide/review.md";
  const original = rule("Consult `./guide/review.md` before signing.");
  const anchored = withGuideEvidence(original, exists);
  expect(anchored.anchors).toEqual(original.anchors);
  expect(anchored.checks).toEqual([{ kind: "scope", role: "complete", target: { glob: "guide/review.md" } }]);
  expect(withGuideEvidence(anchored, exists)).toBe(anchored);
  for (const text of ["Create `guide/review.md`.", "Never read `guide/review.md`.", "Read `gone.md`."]) {
    const proposal = rule(text);
    expect(withGuideEvidence(proposal, exists)).toBe(proposal);
  }
  const unsafe = rule("Read `../guide/review.md`.");
  expect(withGuideEvidence(unsafe, () => true)).toBe(unsafe);
});

it("pins a root script once, leaving absent, conditional and compound commands alone", () => {
  const root = mkdtempSync(join(tmpdir(), "mex-script-check-"));
  try {
    writeFileSync(join(root, "package.json"), JSON.stringify({ scripts: { verify: "exit 1" } }));
    const positive = rule("Run `npm run verify` before merging.");
    const checked = withCommandEvidence([positive], root)[0]!;
    expect(checked.checks).toHaveLength(1);
    expect(withCommandEvidence([checked], root)[0]).toBe(checked);
    expect(positive.checks).toBeUndefined();
    const other = ["Add `npm run verify`.", "Do not use `npm run verify`.", "Run `npm run absent`.",
      "If installed, run `npm run verify`.", "Run `npm run verify && echo done`."].map(rule);
    expect(withCommandEvidence(other, root)).toEqual(other);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
