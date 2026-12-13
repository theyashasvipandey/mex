import { FOLDER_MIRROR_LABEL } from "../knowledge/folder-mirror.js";
import type { Proposal } from "../knowledge/gate.js";
import { mirrorFolders, mirrorGroups, type MirrorGroup } from "../repo-start/history/mirrors.js";
import { hasGeneratedMarker } from "../repo-start/history/mine.js";
import { command, type PinnedTree } from "./git.js";
import type { HistorySample } from "./history-sample.js";
import type { LearningPlan } from "./plan.js";
import { parsePracticeCheck, uncheckedPractice } from "./practice.js";

export const MIRROR_SETTING = "learning.deep.mirrors";
const WITNESS_LIMIT = 1024;

export async function readMirrorGroups(tree: PinnedTree, history: HistorySample): Promise<{ groups: MirrorGroup[]; complete: boolean }> {
  const headTime = Number((await command(tree.root, "git", ["show", "-s", "--format=%ct", tree.head]))?.trim());
  if (!history.complete || !Number.isSafeInteger(headTime) || headTime <= 0) return { groups: [], complete: false };
  const { commits, generated } = history;
  const candidates = mirrorFolders(commits, tree.paths(), headTime, generated);
  const paths = [...new Set(candidates.flatMap(pair => pair.files))];
  if (!paths.length) return { groups: [], complete: true };
  // Only read blobs that could support a rule. Withhold unread witnesses and
  // leave old entries alone if the scan cannot account for them.
  const verified = new Set<string>(), excluded = new Set(generated);
  const wanted = paths.slice(0, WITNESS_LIMIT);
  let complete = wanted.length === paths.length;
  for (let offset = 0; offset < wanted.length; offset += 32) {
    const batch = wanted.slice(offset, offset + 32);
    const texts = await tree.readMany(batch);
    for (const [index, path] of batch.entries()) {
      const text = texts[index];
      if (text === undefined) complete = false;
      else if (hasGeneratedMarker(text.slice(0, 1024))) excluded.add(path);
      else verified.add(path);
    }
  }
  return { groups: mirrorGroups(mirrorFolders(commits, tree.paths(), headTime, excluded, verified), commits), complete };
}

function joinNames(names: string[]): string {
  return names.length === 2 ? names.join(" and ") : names.slice(0, -1).join(", ") + ", and " + names.at(-1);
}

export function mirrorProposal(group: MirrorGroup, plan: Pick<LearningPlan, "origin">): Proposal | undefined {
  const roots = [...group.roots].sort();
  // Keep the roots literal in both the displayed text and the native globs.
  if (roots.some(root => !/^[\w.@+-]+(?:\/[\w.@+-]+)*$/u.test(root) || root.length > 150)) return undefined;
  const scope = roots.map(root => root + "/**");
  const names = joinNames(roots.map(root => "`" + root + "/`"));
  const extensions = group.extensions.filter(ext => /^\.[\w-]+$/u.test(ext));
  const suffix = extensions.length ? " (" + extensions.map(ext => "`" + ext + "`").join(", ") + ")" : "";
  const text = names + " mirror each other" + suffix + (roots.length === 2
    ? ": a file in one has a twin at the same path in the other. When you change one, make the same change to its twin."
    : ": a file in one has twins at the same path in the others. When you change one, make the same change to each twin.");
  if (text.length > 1024 || scope.length > 32) return undefined;
  const practice = parsePracticeCheck({ form: "co-change", when: scope[0], also: scope.slice(1) });
  return { producer: "learn-deeper", key: JSON.stringify([plan.origin, "folder-mirror", roots]), kind: "rule", text, oneLine: text,
    source: { type: "mined", ref: group.commits[0]! }, evidenceClass: "mined", evidence: group.commits.slice(0, 32),
    anchors: { scope, when: [{ type: "hand-in", match: "literal", pattern: "hand-in" }] },
    checks: scope.map(glob => ({ kind: "scope", role: "complete", target: { glob } })),
    model: "none", label: FOLDER_MIRROR_LABEL + "from " + group.commits.length + " commits", practice: uncheckedPractice(practice) };
}
