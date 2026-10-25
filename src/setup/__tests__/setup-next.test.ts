import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, expect, it, vi } from "vitest";
import { runSetupNext } from "../next.js";
import { createPlanState, loadPlanState, savePlanState, unitBatchFile } from "../subsystem-state.js";
import { buildSetupUnitPrompt, discoverSkippedSourceFolders } from "../subsystem-runs.js";
import * as links from "../subsystem-links.js";
import type { SetupBatchApplier } from "../subsystem-apply.js";

vi.mock("../index.js", async (original) => ({
  ...await original<typeof import("../index.js")>(),
  finalizeCodeRepoSetup: vi.fn(async () => ({ dropped: [], drift: null })),
}));

const roots: string[] = [];
afterEach(() => {
  vi.restoreAllMocks();
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});

function fixture() {
  const root = mkdtempSync(join(tmpdir(), "mex-next-unit-"));
  roots.push(root);
  mkdirSync(join(root, ".git"));
  const write = (file: string, text: string) => {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), text);
  };
  for (const file of ["AGENTS.md", "ROUTER.md", "context/architecture.md", "context/conventions.md", "context/stack.md", "context/decisions.md", "context/setup.md", "patterns/INDEX.md", "context/a.md"]) {
    write(`.mex/${file}`, "---\nname: fixture\ndescription: Fixture content\n---\n# Fixture\nFilled.\n");
  }
  const state = createPlanState({ source: "tree", ranking: "size", sourceFiles: 20, target: { min: 1, max: 2 }, candidates: [
    { path: "src/a", files: 20, commits: null, budget: { min: 4, max: 6 } },
  ] });
  state.queue = { mode: "units" };
  state.navigationVersion = 1;
  state.shared.state = "done";
  const apply = vi.fn<SetupBatchApplier["apply"]>(async () => ({ kind: "applied", facts: 1, operations: 1, replayed: false, warnings: [] }));
  const applier = () => ({ apply, close: async () => ({ changed: false }) });
  const save = () => savePlanState(root, state);
  const next = () => runSetupNext({ projectRoot: root, applier, env: { MEX_SETUP_PARALLEL_RUNS: "1" } });
  const read = (file: string) => readFileSync(join(root, file), "utf8");
  return { root, state, write, read, save, next, apply };
}

it("uses the background prompt including navigation data and the complete planned list", async () => {
  const f = fixture();
  f.state.shared.state = "pending";
  f.save();
  let result = await f.next();
  expect(f.read(result.taskFile!)).toBe(buildSetupUnitPrompt(f.root, f.state, null));
  f.write(unitBatchFile("shared"), JSON.stringify([{ setup: { links: [], patterns: [] } }]));
  result = await f.next();
  expect(f.read(result.taskFile!)).toBe(buildSetupUnitPrompt(f.root, loadPlanState(f.root).state!, null, f.state.subsystems[0]));
});

it.each([null, [], { links: "bad" }, { patterns: [{ file: "patterns/task.md", content: "bad" }] }])("refuses malformed setup metadata %j before apply, then accepts the repaired split", async (setup) => {
  const f = fixture();
  f.save();
  await f.next();
  f.write(unitBatchFile("a"), JSON.stringify([{ opId: "setup_a_one", setup }]));
  const refused = await f.next();
  expect(refused.status).toBe("task");
  expect(refused.output).toContain("fix the batch");
  expect(f.read(refused.taskFile!)).toContain("SETUP_APPLY_FAILED");
  expect(f.apply).not.toHaveBeenCalled();
  f.write(unitBatchFile("a"), JSON.stringify([{ opId: "setup_a_one", setup: { links: [] } }]));
  expect((await f.next()).status).toBe("complete");
  expect(f.apply).toHaveBeenCalledWith(".mex/local/setup-ops/a.operations.json", expect.any(Object));
  expect(JSON.parse(f.read(".mex/local/setup-ops/a.operations.json"))).toEqual([{ opId: "setup_a_one" }]);
});

it("hands back diagnostics for a malformed batch left by an earlier run", async () => {
  const f = fixture();
  f.write(unitBatchFile("a"), '[{"setup":{"links":"bad"}}]');
  f.save();
  const result = await f.next();
  expect(result.output).toContain("fix the batch");
  expect(f.read(result.taskFile!)).toContain("setup.links must hold at most 32 links");
  expect(f.apply).not.toHaveBeenCalled();
  expect(loadPlanState(f.root).state!.queue!.awaiting).toMatchObject([{ unit: "subsystem:a", kind: "fix" }]);
});

it.each(["pending", "handed-out", "background"])("resumes an old %s final step without a final agent task and reconciles only once", async (kind) => {
  const f = fixture();
  delete f.state.navigationVersion;
  f.state.subsystems[0]!.state = "done";
  if (kind === "background") delete f.state.queue;
  if (kind === "handed-out") {
    f.state.final.state = "running";
    f.state.queue!.awaiting = [{ unit: "final", kind: "write", repeats: 0 }];
    f.write(".mex/local/setup-next/final.md", "Old final task");
  }
  // Legacy subsystem batches without setup metadata still use default edges.
  f.write(unitBatchFile("a"), "[]");
  f.save();
  const reconcile = vi.spyOn(links, "reconcileSetupNavigation");
  expect((await f.next()).status).toBe("complete");
  expect(loadPlanState(f.root).state!.final.state).toBe("done");
  expect(existsSync(join(f.root, ".mex/local/setup-next/final.md"))).toBe(false);
  expect(f.read(".mex/context/a.md")).toContain("target: context/architecture.md");
  const before = f.read(".mex/ROUTER.md");
  expect((await f.next()).status).toBe("complete");
  expect(reconcile).toHaveBeenCalledTimes(1);
  expect(f.read(".mex/ROUTER.md")).toBe(before);
});

it("upgrades legacy shared patterns without replaying facts, and keeps the prior fact count", async () => {
  const f = fixture();
  delete f.state.navigationVersion;
  f.state.shared.facts = 9;
  f.state.subsystems[0]!.state = "done";
  f.state.queue!.awaiting = [{ unit: "final", kind: "write", repeats: 0 }];
  f.write(unitBatchFile("shared"), '[{"opId":"old"}]');
  f.save();
  const task = await f.next();
  expect(f.read(task.taskFile!)).toContain("missing cross-cutting patterns");
  expect(existsSync(join(f.root, unitBatchFile("shared")))).toBe(false);
  expect(f.apply).not.toHaveBeenCalled();
  f.write(unitBatchFile("shared"), '[{"setup":{"patterns":[]}}]');
  expect((await f.next()).status).toBe("complete");
  expect(loadPlanState(f.root).state).toMatchObject({ navigationVersion: 1, shared: { state: "done", facts: 9 }, final: { state: "done" } });
});

it("records final skipped while shared files are unfilled, then resumes the shared task", async () => {
  const f = fixture();
  f.state.shared.state = "skipped";
  f.state.subsystems[0]!.state = "done";
  f.write(".mex/AGENTS.md", "# [Project Name]\n");
  f.save();
  const result = await f.next();
  expect(result.status).toBe("blocked");
  expect(result.output).toContain("Run `mex setup next`");
  expect(loadPlanState(f.root).state).toMatchObject({ final: { state: "skipped", reason: "the shared files are not filled yet" }, shared: { state: "pending" } });
  expect((await f.next()).taskFile).toBe(".mex/local/setup-next/shared.md");
});

it("saves navigation failure as pending, names recovery, and retries without an agent", async () => {
  const f = fixture();
  f.state.subsystems[0]!.state = "done";
  f.write(".mex/context/a.md", "---\nname: [invalid\n---\n");
  f.save();
  const result = await f.next();
  expect(result.status).toBe("blocked");
  expect(result.output).toContain("rerun `mex setup next`");
  expect(result.output).toContain(".mex/context/a.md");
  expect(loadPlanState(f.root).state!.final.state).toBe("pending");
  f.write(".mex/context/a.md", "---\nname: a\n---\n# A\n");
  expect((await f.next()).status).toBe("complete");
});

function parallelFixture() {
  const f = fixture();
  const state = createPlanState({ ...f.state.plan, candidates: ["a", "b", "c", "d"].map((slug) => ({
    path: `src/${slug}`, files: 20, commits: null, budget: { min: 4, max: 6 },
  })) });
  state.queue = { mode: "units" };
  state.navigationVersion = 1;
  f.apply.mockImplementation(async (file) => existsSync(join(f.root, file))
    ? { kind: "applied", facts: 1, operations: 1, replayed: false, warnings: [] }
    : { kind: "missing" });
  const save = () => savePlanState(f.root, state);
  const next = () => runSetupNext({ projectRoot: f.root, applier: () => ({ apply: f.apply, close: async () => ({ changed: false }) }), env: {} });
  const batch = (slug: string) => f.write(unitBatchFile(slug), JSON.stringify([{ opId: `setup_${slug}_one`, setup: { links: [], patterns: [] } }]));
  return { ...f, state, save, next, batch };
}

it("hands out three tasks, applies out-of-order completions in plan order, and mixes fixes with new work", async () => {
  const f = parallelFixture(); f.save();
  const first = await f.next();
  expect(first.taskFiles).toEqual(["shared", "subsystem-a", "subsystem-b"].map((slug) => `.mex/local/setup-next/${slug}.md`));
  expect(first.output).toContain("all in parallel. Wait for all of them.");
  expect(first.output).toContain("Without subagents, do the tasks one by one.");
  f.batch("b"); f.batch("a"); f.batch("shared");
  f.apply.mockImplementation(async (file) => file.includes("/a.")
    ? { kind: "refused", problems: [{ code: "GROUNDING_NOT_FOUND", message: "repair this fact" }] }
    : { kind: "applied", facts: 1, operations: 1, replayed: false, warnings: [] });
  const mixed = await f.next();
  expect(f.apply.mock.calls.map(([file]) => file)).toEqual(["shared", "a", "b"].map((slug) => `.mex/local/setup-ops/${slug}.operations.json`));
  expect(mixed.taskFiles).toEqual(["subsystem-a", "subsystem-c", "subsystem-d"].map((slug) => `.mex/local/setup-next/${slug}.md`));
  expect(f.read(mixed.taskFiles![0]!)).toContain("repair this fact");
  expect(loadPlanState(f.root).state!.queue!.awaiting!.map((entry) => [entry.unit, entry.kind])).toEqual([
    ["subsystem:a", "fix"], ["subsystem:c", "write"], ["subsystem:d", "write"],
  ]);
});

it("re-hands a missing batch with its repeat count while applying other ready tasks", async () => {
  const f = parallelFixture(); f.save(); await f.next();
  f.batch("shared"); f.batch("b");
  const again = await f.next();
  expect(again.taskFiles).toContain(".mex/local/setup-next/subsystem-a.md");
  expect(again.output).toContain("MEX found no batch file at .mex/local/setup-ops/a.json");
  expect(loadPlanState(f.root).state!.queue!.awaiting!.find((entry) => entry.unit === "subsystem:a")!.repeats).toBe(1);
  expect(f.apply.mock.calls.map(([file]) => file)).toEqual(["shared", "a", "b"].map((slug) => `.mex/local/setup-ops/${slug === "a" ? "a.json" : `${slug}.operations.json`}`));
});

it("resumes a stored single-awaiting object and writes the list format", async () => {
  const f = parallelFixture(); f.state.shared.state = "done"; f.save();
  const path = ".mex/local/setup-plan.json";
  const raw = JSON.parse(f.read(path));
  raw.queue.awaiting = { unit: "subsystem:a", kind: "write", repeats: 1 };
  f.write(path, JSON.stringify(raw));
  const result = await f.next();
  expect(result.taskFiles).toHaveLength(3);
  expect(loadPlanState(f.root).state!.queue!.awaiting![0]).toMatchObject({ unit: "subsystem:a", repeats: 2 });
});

it("names tracked source folders skipped by corpus rules once per plan, omitting the line when none are skipped", () => {
  const f = fixture();
  execFileSync("git", ["init", "-q"], { cwd: f.root });
  f.write("src/a/index.ts", "export const indexed = true;");
  execFileSync("git", ["add", "src"], { cwd: f.root });
  expect(discoverSkippedSourceFolders(f.root)).toEqual([]);
  const clean = buildSetupUnitPrompt(f.root, f.state, null);
  expect(clean).not.toContain("Source folders outside the code graph");
  f.write("build/tasks.ts", "export function build() {}");
  execFileSync("git", ["add", "build"], { cwd: f.root });
  expect(discoverSkippedSourceFolders(f.root)).toEqual(["build/"]);
  // Existing plan is cached; a fresh plan includes the newly observed source folder.
  expect(buildSetupUnitPrompt(f.root, f.state, null)).toBe(clean);
  delete f.state.skippedSourceFolders;
  const line = "Source folders outside the code graph: `build/`. Ground facts to indexed code instead.";
  expect(buildSetupUnitPrompt(f.root, f.state, null)).toContain(line);
  expect(buildSetupUnitPrompt(f.root, f.state, null, f.state.subsystems[0])).toContain(line);
});

it("keeps uninspected outstanding tasks if a later apply stops for graph recovery", async () => {
  const f = parallelFixture(); f.save(); await f.next();
  f.batch("shared"); f.batch("a");
  f.apply.mockImplementation(async (file) => file.includes("/a.")
    ? { kind: "refused", problems: [{ code: "GRAPH_STALE", message: "refresh needed" }] }
    : { kind: "applied", facts: 1, operations: 1, replayed: false, warnings: [] });
  const stopped = await runSetupNext({ projectRoot: f.root,
    applier: () => ({ apply: f.apply, close: async () => ({ changed: false }) }),
    refreshGraph: async () => { throw new Error("graph refresh stopped"); },
  });
  expect(stopped.status).toBe("blocked");
  const state = loadPlanState(f.root).state!;
  expect(state.shared.state).toBe("done");
  expect(state.queue!.awaiting!.map((entry) => entry.unit)).toEqual(["subsystem:a", "subsystem:b"]);
});
