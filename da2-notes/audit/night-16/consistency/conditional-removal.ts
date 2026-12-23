import type { PinnedTree } from "./git.js";
import type { Candidate } from "./harvest/types.js";
import type { Routed } from "./route.js";
import { LEARNED_TRIAL_LABEL } from "./trial-outcomes.js";

// A description of removed code is not a blanket ban when the author goes
// on to specify conditional alternatives for the same subject. Only flag
// an omitted choice if both branches have API witnesses in the scoped file.
function alternatives(routed: Routed, candidate: Candidate) {
  const { proposal, sources } = routed;
  const [cited] = sources, quote = proposal.source.quote, scope = proposal.anchors?.scope;
  if (routed.proven || routed.status !== "active" || proposal.fix || routed.route === "process-rule"
    || !quote || !cited || sources.length !== 1 || cited.kind !== "pr-text" || !scope || scope.length !== 1
    || candidate.kind !== "pr-text" || candidate.prState !== "merged" || !candidate.pull || candidate.pull !== cited.pull
    || candidate.hash !== cited.hash || candidate.link !== cited.link || candidate.prText !== candidate.text
    || !candidate.changedPaths?.includes(scope[0]!) || !candidate.text.includes(quote)) return;
  const claim = (proposal.oneLine ?? "").replace(scope[0]!, "");
  const ban = /\b(?:do not|don['’]t|never|must not|avoid)\b/iu;
  if (!ban.test(claim) || ban.test(quote) || !/\b(?:remove[sd]|replace[sd]|drop(?:s|ped)|eliminate[sd])\b/iu.test(quote)
    || /\b(?:if|when|unless|except|only|otherwise|provided|before|after|while|until|where)\b/iu.test(claim)) return;
  const [before, following, extra] = candidate.text.split(quote);
  if (!before || !following || extra !== undefined) return;
  const branches = /^[ \t]+([^\r\n]{1,300}):\r?\n\s*[-*] (?:If|When) ([^\r\n]+)\r?\n\s*[-*] (?:Otherwise|Else)\b([^\r\n]+)/iu.exec(following);
  if (!branches) return;
  const words = (text: string) => new Set((text.toLowerCase().match(/[a-z]{6,}/gu) ?? []).map(word => word.replace(/s$/u, "")));
  const prior = words(before), citedTerms = words(quote), subject = words(branches[1]!);
  if (![...words(claim)].some(term => prior.has(term) && !citedTerms.has(term) && subject.has(term))) return;
  const apis = (part: string) => [...part.matchAll(/\x60([A-Za-z_]\w{2,79})\(\)\x60/gu)].map(m => m[1]!);
  const first = apis(branches[2]!), second = apis(branches[3]!);
  if (!first.length || !second.length || first.some(name => second.includes(name))
    || [...first, ...second].some(name => new RegExp("\\b" + name + "\\b", "u").test(claim))) return;
  return { file: scope[0]!, first, second };
}

export async function holdUnqualifiedChoices(items: readonly Routed[], candidates: readonly Candidate[], tree: Pick<PinnedTree, "readMany">) {
  const descriptions = new Map(candidates.filter(c => c.kind === "pr-text" && c.pull).map(c => [c.pull, c]));
  const pending = items.flatMap(item => {
    const source = item.sources[0], candidate = source && descriptions.get(source.pull);
    const choice = candidate && alternatives(item, candidate);
    return choice ? [{ item, ...choice }] : [];
  }).slice(0, 8);
  if (!pending.length) return 0;
  const files = await tree.readMany(pending.map(p => p.file));
  let held = 0;
  for (const [i, { item, first, second }] of pending.entries()) {
    const code = files[i];
    if (!code) continue;
    const present = (name: string) => new RegExp("\\b" + name + "\\s*\\(", "u").test(code);
    if (!first.some(present) || !second.some(present)) continue;
    item.status = item.proposal.status = "proposed";
    item.proposal.label = item.proposal.label?.replace(LEARNED_TRIAL_LABEL, "");
    held++;
  }
  return held;
}
