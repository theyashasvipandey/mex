import { basename } from "node:path";
import { stripVTControlCharacters } from "node:util";
import { readKey } from "./keys.js";
import { MARGIN, pad, Rich, wrapText } from "./rich.js";
import { TerminalBlock } from "./select.js";
import type { LocationOptions } from "../record/location.js";

type Print = (line: string) => void;
type Detail = readonly [label: string, value: string];

export async function confirmAnalysis(options: {
  rich?: Rich;
  write: Print;
  width?: number;
  introduction?: string;
  agent?: string;
  showTitle?: boolean;
  notices?: readonly string[];
  details: readonly Detail[];
  read?: () => Promise<string>;
  block?: TerminalBlock;
}): Promise<boolean> {
  const { rich, write, introduction, agent, notices = [], details } = options;
  const read = options.read ?? (() => readKey());
  if (rich) {
    if (options.showTitle !== false) for (const line of rich.section("DEEP ANALYSIS")) write(line);
    if (introduction) for (const line of rich.text([introduction])) write(line);
    if (agent) for (const line of rich.text([agent])) write(line);
    for (const line of rich.text(notices.map(line => rich.codeTint(line)), true)) write(line);
    if (introduction || notices.length) write("");
  } else {
    if (options.showTitle !== false) write("Deep analysis");
    if (introduction) write(introduction);
    if (agent) write(agent);
    for (const line of notices) write(line);
  }
  const block = rich ? options.block ?? new TerminalBlock() : undefined;
  const table = () => details.flatMap(([label, value]) => {
    if (!rich) return [`${label}: ${value}`];
    const width = Math.max(20, (options.width ?? process.stdout.columns ?? 100) - MARGIN.length - 18);
    return wrapText(rich.codeTint(value), width).map((line, i) => `${MARGIN}${rich.dim(pad(i ? "" : label, 17))}${line}`);
  });
  let open = false;
  try {
    for (;;) {
      const keys: ReadonlyArray<readonly [string, string]> = [["Enter", "proceed"], open ? ["h", "hide details"] : ["d", "details"]];
      const lines = [...(open ? [...table(), ""] : []), rich?.keys(keys) ?? keys.map(([key, label]) => `[${key}] ${label}`).join("  ")];
      if (block) block.draw(lines);
      else for (const line of lines) write(line);
      const key = await read();
      if (key === "enter") return true;
      if (key === "quit") return false;
      if (key === "d") open = true;
      if (key === "h") open = false;
    }
  } finally { block?.clear(); }
}

export const ANALYSIS_STAGES = ["Read sources", "Sort sources", "Group lessons", "Write and check rules", "Decide what to keep"] as const;

export interface AnalysisActivity {
  agent: string;
  stage: number;
  done?: number;
  total?: number;
  unit?: string;
  finished: readonly string[];
  current?: { subject: string; title?: string; startedAt: string };
  recent: ReadonlyArray<{ subject: string; title?: string; result: string }>;
  tokens: number;
  tokensEstimated?: boolean;
  startedAt: string;
}

export interface AnalysisOutcome {
  sources: number;
  learned: number;
  keptAutomatically: number;
  toConfirm: number;
  dropped: number;
  tokens: number;
  minutes: number;
}

interface AnalysisRecords {
  readActivity(location: LocationOptions, jobId: string): AnalysisActivity | null;
  readOutcome(location: LocationOptions, jobId: string): AnalysisOutcome | null;
}

let records: Promise<AnalysisRecords | undefined> | undefined;
export function analysisRecords(): Promise<AnalysisRecords | undefined> {
  return records ??= import("../learn-deeper/activity.js").catch((error: NodeJS.ErrnoException) => {
    // A UI-only build can still show the older progress fields.
    if ((error.code === "ERR_MODULE_NOT_FOUND" || error.code === "ERR_LOAD_URL")
      && error.message.replace(/\\/gu, "/").includes("learn-deeper/activity")) return undefined;
    throw error;
  });
}

export const WATCH_HINT = "Any key: keep it running in the background · `mex cancel`: stop it";
export const DETACH_HINT = "Run `mex` here to watch it and see your summary · `mex cancel` stops it";
const SPINNER = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];
const clean = (text: string) => stripVTControlCharacters(text).replace(/[\p{Cc}\p{Cf}]/gu, " ").trim();
const count = (number: number) => number.toLocaleString("en-US");
const elapsed = (since: string, now: number) => Math.max(0, Math.floor((now - Date.parse(since)) / 1000)) || 0;

export function activityCount(activity: AnalysisActivity): string {
  const amount = activity.total === undefined ? activity.done === undefined ? "" : count(activity.done)
    : `${activity.done === undefined ? "" : `${count(activity.done)} of `}${count(activity.total)}`;
  return amount && `${amount}${activity.unit ? ` ${clean(activity.unit)}` : ""}`;
}

export function renderAnalysisActivity(root: string, activity: AnalysisActivity, options: {
  rich?: Rich; now?: number; status?: string;
} = {}): string[] {
  const now = options.now ?? Date.now();
  const { rich, status } = options;
  const repo = clean(basename(root));
  const agent = clean(activity.agent);
  const seconds = elapsed(activity.startedAt, now);
  const time = `${Math.floor(seconds / 60)}m ${String(seconds % 60).padStart(2, "0")}s`;
  const tokens = activity.tokens >= 1000 ? `${Math.round(activity.tokens / 1000)}k` : count(activity.tokens);
  const progress = activityCount(activity);
  const summary = `${time} · ${tokens} tokens${activity.tokensEstimated ? " (estimated)" : ""}`;
  if (!rich) {
    const stage = ANALYSIS_STAGES[activity.stage] ?? "Running";
    return [`Deep analysis · ${repo} · ${agent} · ${summary} · ${stage}${progress ? ` ${progress}` : ""}${status ? ` · ${status}` : ""}`];
  }
  const done = activity.done, total = activity.total;
  const barLength = done !== undefined && total ? Math.max(0, Math.min(12, Math.round(12 * done / total))) : undefined;
  const bar = barLength === undefined ? "" : `${rich.cmd("▰".repeat(barLength))}${rich.dim("▱".repeat(12 - barLength))}  `;
  const stages = ANALYSIS_STAGES.map((stage, i) => {
    if (i < activity.stage) return `${MARGIN}${rich.paint("ok", "✓")} ${pad(stage, 24)}${rich.dim(clean(activity.finished[i] ?? ""))}`;
    if (i > activity.stage) return `${MARGIN}${rich.dim(`· ${stage}`)}`;
    return `${MARGIN}${rich.cmd(SPINNER[Math.floor(now / 250) % SPINNER.length]!)} ${pad(rich.bold(stage), 24)}${bar}${progress}`;
  });
  const current = activity.current;
  return [
    `${rich.pill("DEEP ANALYSIS", "paper")}  ${rich.bold(repo)}${agent ? rich.dim(` · ${agent}`) : ""}        ${rich.dim(summary)}`,
    "", ...stages, "",
    ...(status ? rich.text([status], true) : []),
    ...(current ? rich.text([`${rich.cmd(agent)} is working on ${rich.bold(clean(current.subject))}${current.title ? ` ${rich.dim(clean(current.title))}` : ""}  ${rich.dim(`${elapsed(current.startedAt, now)}s`)}`]) : []),
    ...activity.recent.slice(0, 3).flatMap(item => rich.text([`  ✓ ${clean(item.subject)}${item.title ? ` ${clean(item.title)}` : ""} → ${clean(item.result)}`], true)),
    "", ...rich.text([rich.codeTint(WATCH_HINT)]),
  ];
}
