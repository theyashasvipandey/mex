import { mkdtempSync, realpathSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, it, vi } from "vitest";
import { claimHash } from "../../knowledge/state.js";
import { setCheckoutEnabled } from "../../controls/index.js";
import { ModelWaitError, type runModel } from "../../model-runner/index.js";
import { openRecord } from "../../record/index.js";
import { enqueueJob, ownerId } from "../../record/jobs.js";
import { ZERO } from "../../record/usage.js";
import { PinnedTree } from "../git.js";
import "../job.js";
import { saveObservations } from "../observations.js";
import { initialState, runPipelineBatch, type PipelineInput } from "../pipeline.js";
import { LEARN_KIND } from "../plan.js";
import * as bundled from "../bundled.js";
import * as proof from "../prove.js";
import { gateReply, gateTargets, isGatePrompt, isNormPrompt } from "./fixtures/gate.js";
import { candidate, fixtureAt, fixtureNorm, fixturePath, observation } from "./fixtures/observations.js";

const broad = "Use `queueTransport` for every dispatch in `src/queue.ts`.";
const reply = (value: unknown) => ({ text: JSON.stringify(value), selectedModel: "fixture",
  usage: { ...ZERO, model: "fixture", estimated: false } });

it.each([
  { name: "removes an unsupported reason and reuses the edit after a gate wait", version: 42, approved: true, review: true, reason: true },
  { name: "does not transfer an edited draft's proof to a gate split", version: 42, approved: true, review: true, bundled: true },
  { name: "retains split handling for a writer draft", version: 42, approved: false, review: false, bundled: true },
  { name: "reviews an approved draft and reuses the edit after a gate wait", version: 42, approved: true, review: true },
  { name: "never rewrites a refused draft even if its old file is missing", version: 42, approved: true, review: false, refused: true },
  { name: "respects an older offer without scope review", version: 42, approved: false, review: false },
  { name: "preserves the earlier pipeline's stages even with a new offer", version: 40, approved: true, review: false },
] as const)("$name", async row => {
  const { version, approved, review } = row;
  const reason = "reason" in row ? "This guarantees delivery even during outages." : undefined;
  const split = "bundled" in row;
  const splitDraft = vi.spyOn(bundled, "bundledDrafts");
  const root = realpathSync(mkdtempSync(join(tmpdir(), "mex-scope-review-")));
  const writer = openRecord({ home: join(root, "mex"), projectPath: root, isNetwork: () => false });
  const prove = vi.spyOn(proof, "proveEntry");
  try {
    const { project_id: project, path: checkout } = setCheckoutEnabled(writer, root, true);
    const { job } = enqueueJob(writer, { kind: LEARN_KIND, projectId: project });
    const owner = ownerId("foreground");
    writer.db.prepare("UPDATE jobs SET state='running',owner=? WHERE id=?").run(owner, job.id);

    const item = observation(1);
    const source = candidate(1, fixtureNorm, {
      lines: [{ id: item.source.node!, role: "maintainer", at: fixtureAt, text: fixtureNorm }],
    });
    const put = writer.db.prepare("INSERT INTO settings VALUES(?,?,?)");
    if ("refused" in row) put.run(project, "learning.deep.refused.previous", JSON.stringify([claimHash(broad)]));
    const prefix = "learning.deep.v2." + job.id + ".";
    put.run(project, prefix + "cand.0", JSON.stringify([source]));
    put.run(project, prefix + "observations.0", JSON.stringify([item.id]));
    saveObservations(writer.db, project, [item], fixtureAt);

    const tree = new PinnedTree(root, "fixture", new Map([[fixturePath, "queue"]]));
    vi.spyOn(tree, "read").mockResolvedValue("export const queueTransport = {};");
    const origin = { host: "github.com", slug: "acme/transport" };
    const plan = { checkout, origin, source: origin, head: tree.head, agent: "codex", setup: "mixed",
      ceiling: 100_000, until: fixtureAt, harvest: { mode: "backfill" },
      ...(approved ? { scopeReview: true } : {}) } as PipelineInput["plan"];
    const stages: string[] = [];
    const claim = review && !reason ? fixtureNorm : broad;
    let pause = review;
    const model = vi.fn<typeof runModel>(async ({ prompt, fixed }) => {
      if (isNormPrompt(prompt)) {
        stages.push("writer");
        return reply({ norms: [{ text: broad, reason, kind: item.kind, scope: [fixturePath], support: ["o1"], patternable: false }] });
      }
      if (isGatePrompt(prompt)) {
        stages.push("gate");
        expect(prove.mock.calls.at(-1)?.[0]).toMatchObject({ claim, why: "" });
        expect(gateTargets(prompt).map(target => target.text)).toEqual([claim]);
        if (pause) {
          pause = false;
          throw new ModelWaitError("queue");
        }
        // Even a successful replacement must be rejected if the normal gate votes against it.
        return reply(gateReply(prompt, () => ({ verdict: split ? "drop-bundled" : "drop-overreach" })));
      }
      stages.push("review");
      expect(prove).not.toHaveBeenCalled();
      expect(JSON.parse(prompt.slice(fixed!.length))).toMatchObject([
        { id: "d1", draft: reason ? broad + " " + reason : broad, evidence: [{ quote: fixtureNorm }] },
      ]);
      return reply({ edits: [{ id: "d1", text: claim }] });
    });
    const run = () => runPipelineBatch({ context: { writer, job: { ...job, owner, state: "running" }, params: {}, checkpoint: undefined },
      state: { ...initialState(), version, phase: "write", chunks: 1, batches: 1, triaged: 1, early: true, harvestDone: true },
      plan, weekly: false, gaps: new Set(), deps: { model, tree, now: () => Date.parse(fixtureAt) } });
    if (review) await expect(run()).rejects.toMatchObject({ reason: "queue" });
    const result = await run();
    expect(stages).toEqual(review ? ["writer", "review", "gate", "gate"] : ["writer", "gate"]);
    expect(result.state.counts).toMatchObject({ "calls.norm": 1, "calls.gate": 1,
      [split ? "gate.drop-bundled" : "gate.drop-overreach"]: 1 });
    if (split && !review) expect(splitDraft).toHaveBeenCalled();
    else expect(splitDraft).not.toHaveBeenCalled();
    expect(result.state.counts["calls.scope-review"]).toBe(review ? 1 : undefined);
    expect(result.state.counts["scope-narrowed"]).toBe(review ? 1 : undefined);
    expect(result.results).toBe(0);
  } finally {
    splitDraft.mockRestore();
    prove.mockRestore();
    writer.close();
    rmSync(root, { recursive: true, force: true });
  }
});
