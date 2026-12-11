/**
 * Recompute stored process checks after a learn run. Personal notes are the
 * live copy. A shared team file keeps the verdict it was shared with.
 * A missing sample does not change a verdict: failing to read is not evidence
 * the team stopped.
 */
import { isDeepStrictEqual } from "node:util";
import { parseEntry, serializeEntry } from "../knowledge/entry.js";
import { publishNotes, snapshotNotes, type NoteSnapshot } from "../knowledge/personal-store.js";
import type { RecordWriter } from "../record/index.js";
import { fetchPracticeSample } from "./practice-sample.js";
import { practiceAfterSample, type MergedPull } from "./practice.js";

const UNTIL_KEY = "learning.practice.until";
const gapLine = "Recent merged pull requests could not be read, so process rules keep their last check.";

export function rescorePracticeNotes(files: ReadonlyMap<string, string>, pulls: readonly MergedPull[], until: string, at: string): {
  files: Map<string, string>; changes: Array<{ id: string; from: string; to: string }>;
} {
  const next = new Map(files);
  const changes: Array<{ id: string; from: string; to: string }> = [];
  for (const [id, raw] of files) {
    let entry;
    try { entry = parseEntry(raw); }
    catch { continue; }
    const previous = entry.mex.practice;
    if (!previous?.check) continue;
    const scored = practiceAfterSample(previous, pulls, until, at);
    if (isDeepStrictEqual(scored, previous)) continue;
    try {
      next.set(id, serializeEntry({ ...entry, mex: { ...entry.mex, practice: scored } }));
      if (scored.verdict !== previous.verdict) changes.push({ id, from: previous.verdict, to: scored.verdict });
    } catch { /* Keep the note that was already saved. */ }
  }
  return { files: next, changes };
}

function needsSample(files: ReadonlyMap<string, string>): boolean {
  for (const raw of files.values()) {
    try { if (parseEntry(raw).mex.practice?.check) return true; }
    catch { /* A note that does not parse is not scored. */ }
  }
  return false;
}

function remember(writer: RecordWriter, project: string, until: string): void {
  writer.db.prepare("INSERT INTO settings(scope,key,value) VALUES(?,?,?) ON CONFLICT(scope,key) DO UPDATE SET value=excluded.value")
    .run(project, UNTIL_KEY, until);
}

/** One sample per learning window. Later steps of the same run reuse the marker. */
export async function refreshLearnedPractice(input: {
  writer: RecordWriter; project: string; until: string; at: string; gaps: Set<string>;
  client?: { anonymous: boolean; repo: { host: string; slug: string }; graphql: (query: string, variables: Record<string, unknown>) => Promise<unknown> };
}): Promise<void> {
  let before: NoteSnapshot;
  try { before = snapshotNotes(input.writer, input.project); }
  catch { return; }
  if (!needsSample(before.files) || input.writer.setting(input.project, UNTIL_KEY) === input.until) return;
  const client = input.client;
  let sample: MergedPull[] | undefined;
  if (client && !client.anonymous) {
    try { sample = await fetchPracticeSample(client.graphql, client.repo, input.until); }
    catch { sample = undefined; }
  }
  if (!sample) {
    input.gaps.add(gapLine);
    remember(input.writer, input.project, input.until);
    return;
  }
  const scored = rescorePracticeNotes(before.files, sample, input.until, input.at);
  const changed = [...scored.files].some(([id, raw]) => raw !== before.files.get(id));
  try {
    if (changed) publishNotes(input.writer, input.project, before, scored.files, () => {});
  } catch {
    input.gaps.add("A process rule's check against recent merges could not be saved.");
  }
  remember(input.writer, input.project, input.until);
}