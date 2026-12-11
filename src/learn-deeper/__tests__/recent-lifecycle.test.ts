import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it, vi } from "vitest";
import { buildKnowledgeCommands } from "../../knowledge/cli.js";
import { tickLearned } from "../../knowledge/mutations.js";
import { snapshotNotes } from "../../knowledge/personal-store.js";
import { acquireModelAdmission } from "../../model-runner/budget-queue.js";
import { recordedModelSpend } from "../../model-runner/consent.js";
import type { runModel } from "../../model-runner/index.js";
import { enqueueJob, ownerId } from "../../record/jobs.js";
import { learningRunPrefix } from "../../record/learning-rows.js";
import { ZERO } from "../../record/usage.js";
import { PinnedTree } from "../git.js";
import { planHarvest } from "../harvest/index.js";
import { initialState, runPipelineBatch } from "../pipeline.js";
import { LEARN_KIND, reviewWindow } from "../plan.js";
import { RECENT_SETTING, type RecentPull } from "../recent-decisions.js";
import { sourceDigest } from "../source.js";
import { WEEKLY_KIND } from "../weekly-schedule.js";
import { commit, hook, notes, openWeekly, original, reply, repo, useLearningFixture } from "./fixtures/learning.js";

useLearningFixture();

it("publishes the exact checked decision, retires a missing one, and honors mex wrong on re-learning", async () => {
  const path = "renderer.ts", quote = "Keep filter changes in the upstream renderer.";
  writeFileSync(join(repo, path), "export const renderer = true;\n");
  const head = commit("Add renderer");
  const tree = (await PinnedTree.open(repo, head))!;
  const writer = openWeekly();
  const project = writer.checkout(repo)!.project_id;
  const window = reviewWindow();
  const at = new Date(Date.parse(window.until) - 60_000).toISOString();
  const link = "https://github.com/example/memory/pull/47";
  const pulls: RecentPull[] = [{ source: "closed", point: { id: "47", at }, title: "Change display filters",
    paths: [path], texts: [{ at, cite: true, text: quote, link, node: "team_node", hash: sourceDigest(quote) }] }];
  let keep = true;
  const model = vi.fn<typeof runModel>(async request => {
    expect(request.prompt).toContain("Find up to 8 team decisions");
    expect(request.prompt).toContain(quote);
    if (request.consented) {
      const admission = await acquireModelAdmission({ agent: request.agent, model: "fixture",
        projectPath: request.projectRoot, consented: request.consented });
      expect(admission).toBeDefined();
      try { admission!.finish({ ...ZERO, input: 600, output: 100, estimated: false, model: "fixture" }, true); }
      finally { admission!.close(); }
    }
    return reply({ findings: keep ? [{ headline: "Display filters live upstream", for_agent: quote,
      why: "The team maintains the display filters upstream.", kind: "decided", evidence: [{ source: "s2", quote }] }] : [] });
  });
  try {
    const run = async (weekly: boolean) => {
      const agent = "codex" as const;
      const harvest = await planHarvest({ checkout: repo, head, source: original, agent, ...window,
        mode: weekly ? "weekly" : "backfill", recentDecisions: true }, { tree });
      const plan = { checkout: repo, head, origin: original, source: original, visibility: "private" as const,
        agent, setup: "mixed" as const, preferred: [], pulls: [], docs: [], sessions: [], refresh: false, gaps: [],
        ...window, estimate: harvest.estimate, ceiling: harvest.ceiling, harvest: { ...harvest } };
      const { job } = enqueueJob(writer, { kind: weekly ? WEEKLY_KIND : LEARN_KIND, projectId: project });
      const claimed = { ...job, state: "running" as const, owner: ownerId("foreground") };
      writer.db.prepare("UPDATE jobs SET state='running',owner=? WHERE id=?").run(claimed.owner, job.id);
      writer.db.prepare("INSERT INTO settings VALUES(?,?,?)").run(project, learningRunPrefix(job.id) + "recent.pulls", JSON.stringify(pulls));
      const out = await runPipelineBatch({ context: { writer, job: claimed, params: {}, checkpoint: undefined }, plan,
        state: { ...initialState(), phase: "write", harvestDone: true }, weekly, gaps: new Set(),
        deps: { model, tree, now: () => Date.parse(window.until) } });
      writer.db.prepare("UPDATE jobs SET state='done' WHERE id=?").run(job.id);
      return { job, out };
    };
    const initial = await run(false);
    expect(initial.out.results).toBe(1);
    expect(model).toHaveBeenCalledTimes(1);
    expect(recordedModelSpend(writer, initial.job.id)).toBe(700);
    expect(initial.out.state.counts["tokens.recent"]).toBe(700);
    const [entry] = notes(writer, initial.job);
    expect(entry?.mex).toMatchObject({ kind: "decision", status: "active", scope: [path], one_line: quote,
      source: { ref: link, quote } });
    const id = entry!.mex.id;
    const checked = JSON.parse(writer.setting(project, RECENT_SETTING)!).targets[0];
    tickLearned(id, { projectPath: repo });
    expect(notes(writer, initial.job)[0]?.mex.source.label).toBe("Recent decision. Display filters live upstream");
    expect(checked.confirmed).toBe(sourceDigest(snapshotNotes(writer, project).files.get(id)!));

    keep = false;
    const weekly = await run(true);
    expect(weekly.out.results).toBe(0);
    expect(notes(writer, weekly.job)[0]?.mex).toMatchObject({ id, status: "retired",
      retired: { reason: "No longer supported by recent sources." } });
    expect(JSON.parse(writer.setting(project, RECENT_SETTING)!).targets).toEqual([]);

    keep = true;
    expect((await run(true)).out.results).toBe(1);
    const cwd = process.cwd();
    process.chdir(repo);
    try {
      const wrong = buildKnowledgeCommands().find(command => command.name() === "wrong")!;
      await wrong.parseAsync([id, "The team adopted a different direction.", "--json"], { from: "user" });
    } finally { process.chdir(cwd); }
    expect(writer.setting(project, "knowledge.retired." + id)).toBeDefined();
    expect((await run(true)).out.results).toBe(0);
    expect(JSON.parse(writer.setting(project, RECENT_SETTING)!).targets).toEqual([]);
    expect(hook("SessionStart", "after-wrong", { source: "startup" })).not.toContain(quote);
  } finally { writer.close(); }
});
