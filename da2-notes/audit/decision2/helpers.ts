import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setCheckoutEnabled } from "../../join/src/controls/index.js";
import { buildIndex } from "../../join/src/file-index/build.js";
import { createJudgeKind } from "../../join/src/judge/job.js";
import { evaluate, nativeRequest, recordChecks } from "../../join/src/judge/native.js";
import { runJudgeSync } from "../../join/src/judge/sync.js";
import { propose } from "../../join/src/knowledge/gate.js";
import { parseEntry } from "../../join/src/knowledge/entry.js";
import { tickLearned, untickLearned, wrong } from "../../join/src/knowledge/mutations.js";
import { snapshotNotes } from "../../join/src/knowledge/personal-store.js";
import { recallLearned } from "../../join/src/knowledge/recall-learned.js";
import { ModelRunError, type runModel } from "../../join/src/model-runner/index.js";
import { parsePatterns, patternPrompt } from "../../join/src/learn-deeper/write.js";
import { citesRejection } from "../../join/src/learn-deeper/prove.js";
import { openHooksReadOnly, openRecord } from "../../join/src/record/index.js";
import { enqueueJob, ownerId, registerJobKind, requeueReadyJobs, runOneBatch, type JobRow } from "../../join/src/record/jobs.js";
import { shortHash } from "../../join/src/record/project.js";
import { ZERO } from "../../join/src/record/usage.js";
import type { Candidate, HarvestPlan } from "../../join/src/learn-deeper/harvest/types.js";
import { createLearnKind } from "../../join/src/learn-deeper/job.js";
import * as gitReads from "../../join/src/learn-deeper/git.js";
import { historySample } from "../../join/src/learn-deeper/history-sample.js";
import { MIRROR_SETTING, mirrorProposal } from "../../join/src/learn-deeper/mirrors.js";
import { initialState, reviewRows, trialReceiptKey } from "../../join/src/learn-deeper/pipeline.js";
import { prUnits } from "../../join/src/learn-deeper/pr-units.js";
import { sourceDigest } from "../../join/src/learn-deeper/source.js";
import { LEARN_KIND, Plan } from "../../join/src/learn-deeper/plan.js";
import { refreshLearnedPractice } from "../../join/src/learn-deeper/practice-refresh.js";
import { procedureEstimate, procedureGroups, procedureSamples } from "../../join/src/learn-deeper/procedures.js";
import { createStopCheckKind, diffLocations, queueStopChecks, STOP_CHECK, stopCheckFlags } from "../../join/src/learn-deeper/stop-check.js";
import { setLearningTrial } from "../../join/src/learn-deeper/trial-settings.js";
import assert from "node:assert/strict"
const suite = "C:/mex-test-tmp/da2/audit/decision2",binary = suite+(process.env.MEX_PROBE_RELEASE==="3"?"/ordered.exe":process.env.MEX_PROBE_RELEASE==="2"?"/scoped.exe":process.env.MEX_PROBE_RELEASE==="1"?"/release.exe":"/mex-hook.exe");
function fixture() {
  const base = mkdtempSync(join(suite, "case-"));
  const root = join(base, "repo"), home = join(base, ".mex");
  mkdirSync(root);
  const env = { ...process.env, MEX_HOME: base, MEX_HOOK_BINARY: binary, MEX_BACKGROUND: "0", MEX_OFFLINE: "1" };
  const git = (...args: string[]) => execFileSync("git", args, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], env }).trim();
  git("init", "-qb", "main");git("config","core.hooksPath","disabled-hooks");git("config","core.autocrlf","false");
  git("config", "user.name", "Fixture");
  git("config", "user.email", "fixture@example.invalid");
  git("remote", "add", "origin", "https://github.com/acme/service.git");
  for (const area of ["api", "sdk"]) mkdirSync(join(root, area));
  for (let i = 0; i < 3; i++) {
    writeFileSync(join(root, "api", "endpoint.ts"), `export const endpoint = ${i};\n`);
    writeFileSync(join(root, "sdk", "client.ts"), `export const client = ${i};\n`);
    git("add", ".");
    git("-c", "commit.gpgsign=false", "commit", "-qm", `Update endpoint and client ${i}`);
  }
  process.env.MEX_HOOK_BINARY = binary;
  process.env.MEX_HOME = base;
  const writer = openRecord({ home, projectPath: root, isNetwork: () => false });
  const checkout = setCheckoutEnabled(writer, root, true);
  const project = checkout.project_id, head = git("rev-parse", "HEAD");
  const close = () => { writer.close();  };
  const index = () => buildIndex({ root, projectId: project, recordDirectory: writer.location.directory, workers: 0 });
  const hook = (session: string, name: string, extra: Record<string, unknown> = {}, agent = "claude-code") => execFileSync(binary, [agent, name], {
    env, cwd: root, encoding: "utf8", timeout: 20_000, input: JSON.stringify({ session_id: session, cwd: root, hook_event_name: name, ...extra }),
  });
  return { base, home, root, checkout: checkout.path, project, head, writer, index, close, hook, git };
}
type Fixture = ReturnType<typeof fixture>;
const modelReply = (value: unknown) => ({ text: JSON.stringify(value), selectedModel: "fixture", usage: { ...ZERO, model: "fixture", estimated: false } }) as Awaited<ReturnType<typeof runModel>>;
const knowledgeOptions = (f: Fixture) => ({ home: f.home, projectPath: f.checkout });
const judgeRequest = (f: Fixture) => ({ checkout: f.checkout, project_id: f.project, mex_home: f.home,
  record_directory: f.writer.location.directory });


async function runLearning(f: Fixture, model: typeof runModel, state: ReturnType<typeof initialState>, candidates: Candidate[] = [], procedures = false,
  expectedState = "done") {
  const { writer, project, checkout, head } = f;
  const repo = { host: "github.com", slug: "acme/service" } as const;
  const sources = { mode: "backfill", ...(candidates.some(candidate => candidate.kind === "issue") ? { issues: true } : {}) } as HarvestPlan;
  const plan = Plan.parse({ checkout, head, origin: repo, source: repo, visibility: "public", agent: "codex", setup: "best-only",
    since: "2026-01-01T00:00:00.000Z", until: new Date().toISOString(), preferred: [], pulls: [], docs: [],
    sessions: [], refresh: false, gaps: [], estimate: 100_000, ceiling: 150_000, harvest: sources, ...(procedures ? { procedures: true } : {}) });
  registerJobKind(createLearnKind({ model }));
  const job = enqueueJob(writer, { kind: LEARN_KIND, projectId: project, params: plan }).job;
  writer.db.prepare("UPDATE jobs SET checkpoint=? WHERE id=?").run(JSON.stringify({ pull: 0, doc: 0, gaps: [], v2: state }), job.id);
  if (candidates.length) {
    const put = writer.db.prepare("INSERT INTO settings VALUES(?,?,?)");
    put.run(project, `learning.deep.v2.${job.id}.cand.0`, JSON.stringify(candidates));
    put.run(project, `learning.deep.v2.${job.id}.triage.units.0`, JSON.stringify(prUnits(candidates)));
  }
  for (let i = 0; i < 8; i++) {
    if (await runOneBatch(writer, ownerId("foreground"), { only: new Set([job.id]) }) === "idle") break;
  }
  const result = writer.db.prepare("SELECT state,reason FROM jobs WHERE id=?").get(job.id) as unknown as JobRow;
  assert.equal(result.state,expectedState,String(result.reason))
  const summary = String(writer.db.prepare("SELECT summary FROM job_results WHERE job_id=? ORDER BY batch DESC LIMIT 1").get(job.id)?.summary);
  const raw = writer.setting(project, trialReceiptKey(job.id));
  return { job, summary, receipt: raw ? JSON.parse(raw) : undefined };
}


export { fixture, judgeRequest,runLearning,parseEntry,initialState,nativeRequest,snapshotNotes,reviewRows,gitReads }
