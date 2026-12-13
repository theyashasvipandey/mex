import { setPolicy } from "../controls/index.js";
import type { RecordWriter } from "../record/index.js";
import { MIRROR_SETTING } from "./mirrors.js";

const trials = {
  "learning.stopCheck": ["MEX checks changed code against scoped prose rules in the background, within the 3% automatic allowance.", "MEX skips prose rule checks after Stop and spends no tokens on them."],
  "learning.procedures": ["Deep analysis can name procedures from co-changes, with up to five cheap calls within the 3% automatic allowance.", "Deep analysis skips procedure naming and spends no tokens on it."],
  [MIRROR_SETTING]: ["Deep analysis looks for folders kept in step. On by default. No model calls.", "Deep analysis skips looking for folders kept in step."],
  "learning.prDecisions": ["MEX rule files ask for a Decisions section in PR descriptions. This adds no model call.", "MEX rule files omit the PR Decisions instruction. This costs no tokens."],
  "learning.alwaysOn": ["MEX checks broad learned rules at session start. They share up to 450 tokens with recent decisions. On by default. No model calls.", "MEX leaves these learned rules out of new session briefs. Use mex recall to read them."],
  "learning.deep.issues": ["Deep analysis can read qualifying closed issues within its estimated budget.", "Deep analysis skips closed issues and spends no tokens on them."],
} as const;

export type LearningTrial = keyof typeof trials;
export const learningTrials = Object.keys(trials) as LearningTrial[];

export function isLearningTrial(key: string): key is LearningTrial {
  return Object.hasOwn(trials, key);
}

export function setLearningTrial(writer: RecordWriter, key: LearningTrial, value: string, directory: string): { confirmation: string; project: string } {
  if (value !== "on" && value !== "off") throw new Error(`Use on or off for ${key}.`);
  const checkout = writer.checkout(directory);
  if (!checkout) throw new Error("MEX is not registered here. Run `mex` first.");
  setPolicy(writer, checkout.project_id, key, value === "on");
  return { confirmation: trials[key][value === "on" ? 0 : 1], project: checkout.project_id };
}
