import type { KnowledgeEntry } from "./entry.js";

export const RECENT_DECISION_LABEL = "Recent decision. ";

/** Reserved label on quote-checked snapshots published by deep analysis. */
export function isRecentDecision({ mex }: KnowledgeEntry): boolean {
  return mex.kind === "decision" && mex.source.producer === "learn-deeper"
    && !!mex.source.label?.replace(/^Learned, trial\. /u, "").startsWith(RECENT_DECISION_LABEL);
}
