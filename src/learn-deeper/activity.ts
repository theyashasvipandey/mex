import { AGENT_NAMES } from "../model-runner/agents.js";
import { openRecordReadOnly, type RecordReader } from "../record/index.js";
import { learningRunPrefix } from "../record/learning-rows.js";
import type { LocationOptions } from "../record/location.js";
import type { Candidate } from "./harvest/types.js";
import type { PipelineState } from "./pipeline.js";

export const DEEP_STAGES = ["Read sources", "Sort sources", "Group lessons", "Write and check rules", "Decide what to keep"] as const;
export interface Subject { subject: string; title?: string }
export interface DeepActivity {
  agent: string;
  stage: number;
  done?: number;
  total?: number;
  unit?: string;
  finished: string[];
  current?: Subject & { startedAt: string };
  recent: Array<Subject & { result: string }>;
  tokens: number;
  /** The runner may estimate usage when its CLI cannot provide it. */
  tokensEstimated?: boolean;
  startedAt: string;
}

export interface DeepOutcome {
  sources: number;
  learned: number;
  keptAutomatically: number;
  toConfirm: number;
  dropped: number;
  tokens: number;
  minutes: number;
}

export const activityKey = (id: string) => learningRunPrefix(id) + "activity";
export const sourcesRead = (state: PipelineState) => Object.entries(state.counts)
  .filter(([name]) => name.startsWith("harvested.")).reduce((sum, [, value]) => sum + value, 0);

export function sourceSubject(candidate: Candidate | undefined, fallback: string): Subject {
  if (!candidate) return { subject: fallback };
  const clean = (text: string) => text.replace(/[\p{Cc}\p{Cf}]/gu, " ").trim().slice(0, 160);
  const subject = candidate.pull ? `PR #${candidate.pull}`
    : candidate.kind === "revert" ? "Revert" : clean(candidate.path ?? fallback);
  return { subject, ...(candidate.title ? { title: clean(candidate.title) } : {}) };
}

export function activityFor(state: PipelineState, agent: keyof typeof AGENT_NAMES | "claude", startedAt: string,
  tokens: number, recent: DeepActivity["recent"] = []): DeepActivity {
  const stage = { harvest: 0, triage: 1, cluster: 2, write: 3, finish: 3, decide: 4 }[state.phase];
  const count = (name: string) => state.counts[name] ?? 0;
  const finished: string[] = [];
  if (state.harvestDone) finished.push(`${sourcesRead(state)} sources read`);
  if (state.harvestDone && state.triaged >= state.chunks && stage > 1) finished.push(`${count("triage-sorted")} sorted · ${count("triage-kept")} kept`);
  if (stage > 2 && state.harvestDone && state.triaged >= state.chunks && (state.batches || stage === 4)) {
    finished.push(`${count("cluster.write") + count("cluster.propose")} groups to write`);
  }
  if (stage > 3) finished.push(`${count("saved")} rules passed the checks`);
  return {
    agent: AGENT_NAMES[agent === "claude" ? "claude-code" : agent], stage, finished, tokens, recent, startedAt,
    ...(agent === "copilot" ? { tokensEstimated: true } : {}),
    ...(stage === 0 ? { done: sourcesRead(state), unit: "sources" } : {}),
    ...(stage === 1 ? { done: count("triage-sorted"), total: state.harvestDone ? Math.max(count("triage-sorted"),
      sourcesRead(state) - count("covered-sources") - count("historical-docs")) : undefined, unit: "sources" } : {}),
    ...(stage === 3 && state.batches ? { done: state.written, total: state.batches, unit: "batches" } : {}),
  };
}

function readJobValue<T>(location: LocationOptions, read: (reader: RecordReader) => T | undefined): T | null {
  let reader: RecordReader | undefined;
  try {
    reader = openRecordReadOnly(location) ?? undefined;
    return reader ? read(reader) ?? null : null;
  } catch { return null; }
  finally { reader?.close(); }
}

export function readActivity(location: LocationOptions, jobId: string): DeepActivity | null {
  return readJobValue(location, reader => {
    const job = reader.all<{ project_id: string; state: string }>("SELECT project_id,state FROM jobs WHERE id=?", jobId)[0];
    const saved = job?.project_id && reader.setting(job.project_id, activityKey(jobId));
    if (!saved) return;
    const activity = JSON.parse(saved) as DeepActivity;
    return job.state === "running" ? activity : { ...activity, current: undefined };
  });
}

export function readOutcome(location: LocationOptions, jobId: string): DeepOutcome | null {
  return readJobValue(location, reader => {
    const job = reader.all<{ checkpoint: string }>(
      "SELECT checkpoint FROM jobs WHERE id=? AND state IN ('done','done with gaps')", jobId)[0];
    return job?.checkpoint ? (JSON.parse(job.checkpoint) as { outcome?: DeepOutcome }).outcome : undefined;
  });
}
