import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { program } from "../../cli.js";
import {
  buildAgentMemoryPrompt,
  buildExistingNoBriefPrompt,
  buildExistingWithBriefPrompt,
  buildFreshPrompt,
} from "../prompts.js";

const existingPrompts = [
  ["with brief", () => buildExistingWithBriefPrompt('{"files":42}')],
  ["without brief", buildExistingNoBriefPrompt],
] as const;

function checkCommands(prompt: string): void {
  for (const [, topName, subName] of prompt.matchAll(/`mex ([a-z-]+)(?: ([a-z-]+))?/g)) {
    const top = program.commands.find((command) => command.name() === topName);
    expect(top, `Unknown command: ${topName}`).toBeDefined();
    if (subName !== undefined && top!.commands.length > 0) {
      expect(top!.commands.map((command) => command.name()), `Unknown subcommand: ${topName} ${subName}`).toContain(subName);
    }
  }
}

describe("existing-project coverage", () => {
  it.each(existingPrompts)("scales grounded subsystem facts %s", (_name, build) => {
    const prompt = build();
    const coverage = prompt.slice(prompt.indexOf("PASS 1b"), prompt.indexOf("PASS 2"));
    expect(coverage).toContain("Subsystem coverage");
    expect(coverage).toContain("mex graph status --json");
    expect(coverage).toContain("parseHealth.total");
    expect(coverage).toContain("mex wiki build --json");
    expect(coverage).toContain("cluster file count and incoming calls from other subsystems");
    expect(coverage).toContain("mex graph query who-calls <node-id>");
    expect(coverage).toContain("lower bounds");
    expect(coverage).toContain("| under 300 | 3-4 |");
    expect(coverage).toContain("| 300-3,000 | 5-8 |");
    expect(coverage).toContain("| above 3,000 | 8-12 |");
    expect(coverage).toContain("create or extend .mex/context/<slug>.md");
    expect(coverage).toContain("one overview entity of type component and 8-15 focused fact");
    expect(coverage).toContain("claim/entity/alias/anchor rules above");
    expect(coverage).toContain("exact groundsTo node ids, three aliases and refines to the overview");
    expect(coverage).toContain("never replace authored files");
    expect(coverage).toContain("routing-table row and a frontmatter edge in .mex/ROUTER.md");
    expect(coverage).toContain("Self-check: run `mex context index`");
    expect(coverage).toContain("count grounded fact entities per chosen subsystem file");
    expect(coverage).toContain("reached its 8-15-fact target; fill any shortfall and rerun");
    expect(coverage).toContain("one behaviour each");
    expect(coverage).toContain("Never pad: every fact must be true, specific and code-grounded");
    expect(coverage).toContain("write fewer");
    expect(coverage).toContain("report its count and reason in the setup summary");
    expect(prompt.indexOf("PASS 1b")).toBeGreaterThan(prompt.indexOf("PASS 1 —"));
    expect(prompt.indexOf("PASS 3")).toBeGreaterThan(prompt.indexOf("PASS 2"));
  });

  it.each(existingPrompts)("names registered commands %s", (_name, build) => {
    checkCommands(build());
  });

  it("rejects unknown command names and subcommands", () => {
    expect(() => checkCommands("`mex missing-command`")).toThrow();
    expect(() => checkCommands("`mex graph missing-command`")).toThrow();
  });

  it("keeps the coverage pass out of projects without code", () => {
    expect(buildFreshPrompt()).not.toContain("PASS 1b");
    expect(buildAgentMemoryPrompt()).not.toContain("PASS 1b");
  });

  it("keeps manual existing-project setup aligned", () => {
    const template = readFileSync(new URL("../../../templates/SETUP.md", import.meta.url), "utf8");
    const existing = template.split("## Option B")[0]!;
    for (const text of ["PASS 1b", "| under 300 | 3-4 |", "| 300-3,000 | 5-8 |", "| above 3,000 | 8-12 |", "mex context index", "Never pad"]) {
      expect(existing).toContain(text);
    }
    checkCommands(existing);
  });
});
