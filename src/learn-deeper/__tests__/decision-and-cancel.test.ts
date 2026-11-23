import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, it, vi } from "vitest";
import { parseEntry, serializeEntry } from "../../knowledge/entry.js";
import { publishNotes, snapshotNotes } from "../../knowledge/personal-store.js";
import { claimModelBatch, enqueueModelBatch } from "../../model-runner/budget-queue.js";
import type { runModel } from "../../model-runner/index.js";
import { openRecord, openRecordReadOnly, projectIdentity } from "../../record/index.js";
import { enqueueJob, ownerId, registerJobKind, requestJob, runOneBatch, type JobRow } from "../../record/jobs.js";
import { learningRunPrefix } from "../../record/learning-rows.js";
import { ZERO } from "../../record/usage.js";
import { readActivity, readOutcome } from "../activity.js";
import { rememberNote, rememberSetting } from "../cancel.js";
import { createLearnKind } from "../job.js";
import { initialState, reviewRows, reviewRowsKey, runPipelineBatch, type PipelineInput, type ReviewRow } from "../pipeline.js";
import { LEARN_KIND } from "../plan.js";
import { sourceDigest } from "../source.js";

function fixture() {
  const root = mkdtempSync(join(tmpdir(), "mex-learn-decision-"));
  const location = { home: join(root, "mex"), isNetwork: () => false };
  const writer = openRecord(location);
  const project = writer.register(projectIdentity(root)).id;
  const { job } = enqueueJob(writer, { kind: LEARN_KIND, projectId: project });
  return { root, location, writer, project, job, dispose() {
    writer.close();
    rmSync(root, { recursive: true, force: true });
  } };
}

const idFor = (n: number) => `mx_fixture${n}`;
function rawRule(n: number, status: "active" | "proposed" = "proposed") {
  const text = `Use the stable adapter for example ${n}.`;
  return serializeEntry({ text, mex: { id: idFor(n), kind: "rule", scope: ["src/**"],
    source: { producer: LEARN_KIND, type: "review", ref: "https://github.com/example/app/pull/1" },
    evidence: "review", one_line: text, checks: [], status, created: "2026-11-24" } });
}

it.each([false, true])("routes keep, drop and ask across batches with malformed reply=%s", async malformed => {
  const f = fixture();
  const { writer, project, location, root } = f;
  try {
    const job: JobRow = { ...f.job, state: "running", owner: ownerId("foreground") };
    writer.db.prepare("UPDATE jobs SET state='running',owner=? WHERE id=?").run(job.owner, job.id);
    const notes = new Map(Array.from({ length: 10 }, (_, n) => [idFor(n), rawRule(n)]));
    const rows: ReviewRow[] = [...notes].map(([entryId, raw]) => ({
      entryId, claim: parseEntry(raw).text, label: "Learned from PR #1", support: 1, reviewers: 1,
      proven: true, status: "proposed", route: "code-rule", signal: "strong", link: "https://github.com/example/app/pull/1",
    }));
    const insert = writer.db.prepare("INSERT INTO settings VALUES(?,?,?)");
    publishNotes(writer, project, snapshotNotes(writer, project), notes, () => {
      insert.run(project, reviewRowsKey(job.id), JSON.stringify(rows));
      for (const [id, raw] of notes) {
        insert.run(project, learningRunPrefix(job.id) + `decision-input.${id}`, JSON.stringify({
          digest: sourceDigest(raw), evidence: { rule: parseEntry(raw).text, code: "stable(label)", quote: "Use the stable adapter" },
        }));
      }
    });
    const model = vi.fn<typeof runModel>(async request => {
      expect(request).toMatchObject({ purpose: "learn-deeper-decide", role: "cheap" });
      expect(readActivity(location, job.id)).toMatchObject({ stage: 4, current: { subject: "Rules to keep" } });
      expect(request.prompt).toContain("stable(label)");
      const questions: { id: string }[] = JSON.parse(request.prompt.split("\nRules:\n")[1]!);
      const decisions = questions.map(({ id }) => {
        const n = Number(id.at(-1));
        if (n < 2) return { id, decision: n === 0 ? "keep" : "drop", reason: "The evidence answers this." };
        return { id, decision: "ask", lean: n === 2 ? "drop" : "keep", uncertainty: n / 10, reason: "Confirm team intent." };
      });
      return { text: malformed && questions.length === 2 ? "unreadable" : JSON.stringify({ decisions }),
        selectedModel: "fixture", usage: { ...ZERO, model: "fixture", estimated: false } };
    });
    const plan = { agent: "codex", setup: "mixed", checkout: root, ceiling: 100_000, harvest: {} } as PipelineInput["plan"];
    const withCheckFiles = async (_home: string, _id: string, _paths: string[], run: (path: string) => Promise<unknown>) => run(root);
    const gaps = new Set<string>();
    const input: PipelineInput = { context: { writer, job, params: {}, checkpoint: undefined }, plan, gaps, weekly: false,
      state: { ...initialState(), phase: "decide" },
      deps: { model, now: Date.now, tree: { withCheckFiles } as PipelineInput["deps"]["tree"] } };
    for (let batch = 0; batch < 2; batch++) {
      const next = await runPipelineBatch(input);
      expect(next.done).toBe(false);
      input.state = next.state;
    }
    const finished = await runPipelineBatch(input);
    expect(finished.done).toBe(true);
    expect(model).toHaveBeenCalledTimes(2);
    const kept = snapshotNotes(writer, project).files;
    expect(parseEntry(kept.get(idFor(0))!).mex.status).toBe("active");
    expect(kept.has(idFor(1))).toBe(false);
    expect(kept.has(idFor(2))).toBe(false);
    expect(parseEntry(kept.get(idFor(3))!).mex.status).toBe("active");
    const waiting = reviewRows(writer, project, job.id).filter(row => row.status === "proposed");
    expect(waiting.map(row => row.entryId)).toEqual([5, 6, 7, 8, 9].map(idFor));
    expect(waiting[0]).toMatchObject({ lean: "keep", reason: "Confirm team intent." });
    expect(waiting.at(-1)?.lean).toBe(malformed ? undefined : "keep");
    expect(gaps.size).toBe(malformed ? 1 : 0);
  } finally { f.dispose(); }
});

it("cleans up published active and proposed notes when cancellation arrives during the last batch", async () => {
  const f = fixture();
  const { writer, job, project, root } = f;
  const existing = rawRule(0, "active"), setting = "learning.fixture.receipt";
  publishNotes(writer, project, snapshotNotes(writer, project), new Map([[idFor(0), existing]]), () => {});
  const kind = createLearnKind();
  registerJobKind({ ...kind, async runBatch({ job: live }) {
    const batch = enqueueModelBatch(writer, { agent: "codex", model: "gpt-6.1-sol", projectPath: root,
      job: { jobId: job.id, batch: job.batch, projectId: project },
      consented: { ceiling: 1_000, estimate: { ...ZERO, input: 123 } } });
    expect(claimModelBatch(writer, batch)).toBeUndefined();
    writer.db.prepare("UPDATE model_batches SET state='done',charged_units=reserved_units WHERE id=?").run(batch.id);
    const before = snapshotNotes(writer, project);
    const notes = new Map(before.files).set(idFor(1), rawRule(1, "active")).set(idFor(2), rawRule(2));
    publishNotes(writer, project, before, notes, () => {
      for (const n of [1, 2]) rememberNote(writer, live, idFor(n), undefined, notes.get(idFor(n)));
      rememberSetting(writer, live, setting, "saved");
      writer.db.prepare("INSERT INTO settings VALUES(?,?,?)").run(project, setting, "saved");
    });
    expect(requestJob(writer, job.id, "cancel")).toMatchObject({ state: "running", request: "cancel" });
    return { checkpoint: { gaps: [] }, done: true, tokens: 0, results: 2 };
  } });
  try {
    await runOneBatch(writer, ownerId("foreground"));
    expect(writer.db.prepare("SELECT state,tokens_used,results,request FROM jobs WHERE id=?").get(job.id))
      .toEqual({ state: "cancelled", tokens_used: 123, results: 0, request: null });
    expect(snapshotNotes(writer, project).files).toEqual(new Map([[idFor(0), existing]]));
    expect(writer.setting(project, setting)).toBeUndefined();
  } finally { registerJobKind(kind); f.dispose(); }
});

it("reads the durable outcome and shows only actionable gaps in the job summary", () => {
  const f = fixture();
  const { writer, job, location, root } = f;
  const outcome = { sources: 9, learned: 3, keptAutomatically: 2, toConfirm: 1, dropped: 2, tokens: 123, minutes: 2 };
  const origin = { host: "github.com", slug: "example/app" };
  const date = "2026-11-24T00:00:00.000Z";
  const params = { checkout: root, head: "a".repeat(40), origin, source: origin, visibility: "public",
    agent: "codex", setup: "mixed", since: date, until: date, preferred: [], pulls: [], docs: [], gaps: [], estimate: 300, ceiling: 450 };
  const checkpoint = { outcome, gaps: ["Some review paths exceeded the file limit.", "Sign in to GitHub to read private reviews."] };
  writer.db.prepare("UPDATE jobs SET state='done with gaps',params=?,checkpoint=? WHERE id=?")
    .run(JSON.stringify(params), JSON.stringify(checkpoint), job.id);
  writer.db.prepare("INSERT INTO job_results VALUES(?,?,?)").run(job.id, 0, checkpoint.gaps.join(" "));
  const reader = openRecordReadOnly(location)!;
  try {
    const done = { ...job, state: "done with gaps", params: JSON.stringify(params), checkpoint: JSON.stringify(checkpoint) } as const;
    expect(readOutcome(location, job.id)).toEqual(outcome);
    const kind = createLearnKind();
    expect(kind.display?.(done, reader)?.summary).toBe("read 9 sources · 3 rules learned · 1 to confirm · Sign in to GitHub to read private reviews.");
    expect(kind.details?.(done, reader)).toContain(checkpoint.gaps[0]);
  } finally { reader.close(); f.dispose(); }
});
