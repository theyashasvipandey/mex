// Retired experiment only. Never imported by the product.
import { claimHash } from "../../../join/src/knowledge/state.js";
import { safeRaw } from "../../../join/src/learn-deeper/harvest/evidence.js";
import type { Candidate } from "../../../join/src/learn-deeper/harvest/types.js";
import { repeatsSubject, squash } from "../../../join/src/learn-deeper/lesson-text.js";
import type { Draft } from "../../../join/src/learn-deeper/norm-writer.js";

// An early rule can't be rewritten later just because another draft references it.
// Preserve a named replacement before proof, while we still have the full comment.
// Only recognize a direct substitution. Negations, alternatives, version limits and
// qualifications outside the supported instruction must not become new advice.
const identifier = "[A-Za-z_][A-Za-z0-9_]{1,79}";
const oldName = "(?<from>" + identifier + ")", newName = "(?<to>" + identifier + ")";
const goal = "(?<purpose> (?:to|for) [a-z]+(?: [a-z]+){0,8})?[.]?$";
const prohibition = new RegExp("^(?:Do not|Don't|Never) use " + oldName + goal, "u");
const deprecation = new RegExp("^" + oldName + " (?:is|has been) (?:a )?deprecated(?: (?:concept|API|field|method|option))?[,;:.] "
  + "(?:[Ww]e (?:now )?)?(?:[Uu]se|rely on) (?<article>the )?" + newName
  + "(?<noun> flow| API| method| field| option)?(?: instead)?" + goal, "u");
const substitution = new RegExp("^(?:Please use|Use) " + newName + " (?:instead of|rather than) " + oldName + goal, "u");

const unquote = (value: string) => squash(value).replace(/([\x60"'])([A-Za-z_]\w*)\1/gu, "$2");
const symbols = (value: string) => new Set(value.match(/[\p{L}\p{N}_$]+/gu));

function replacementNames(quote: string) {
  const text = unquote(quote);
  const { from, article, to, noun, purpose } = (substitution.exec(text) ?? deprecation.exec(text))?.groups ?? {};
  if (!from || !to || from === to || !/[A-Z_]/u.test(from) || !/[A-Z_]/u.test(to)) return;
  if (purpose && /\b(?:if|unless|when|after|before|except|only|until|without|or|but|not)\b/u.test(purpose)) return;
  return { from, to, article, noun, purpose };
}

function sameDirection(text: string, from: string, to: string): boolean {
  const norm = unquote(text);
  const pair = replacementNames(norm);
  if (pair) return pair.from === from && pair.to === to;
  const parts = norm.split(/[.;]/u).map(part => part.trim()).filter(Boolean);
  if (parts.length !== 2 || prohibition.exec(parts[0]!)?.groups?.from !== from) return false;
  const positive = parts[1]!;
  if (symbols(positive).has(from) || /\b(?:not|avoid|never|unless|except|if|only|instead of|rather than|remove|drop|deprecated)\b/iu.test(positive)) return false;
  return [...positive.matchAll(/\b(?:use|via|through|rely on|with) (?:the )?(\w+)/giu)].some(match => match[1] === to);
}

/** Only a new, unambiguous single-source instruction can be completed. The
 * triage interpretation and the full maintainer comment must agree on the pair.
 * No free text from the cited comment is interpolated into the instruction. */
export function completeEarlyReplacement<T extends Draft>(draft: T, candidates: ReadonlyMap<string, Candidate>): T {
  const { entry, support } = draft;
  if (support.earlier || support.refused || support.source !== "review" || support.observations.length !== 1
    || entry.route !== "code-rule" && entry.route !== "pitfall" || entry.clauses[0]?.text !== entry.claim
    || entry.check || entry.follow || entry.lint || entry.alternatives || entry.when.length) return draft;
  const negative = prohibition.exec(unquote(entry.claim))?.groups;
  const item = support.observations[0]!;
  if (!negative || item.form !== "stated" || !item.stated_as_rule || item.response === "disputed" || !item.source.node
    || item.scope !== "repo" && entry.scope.some(scope => !item.scope.includes(scope))) return draft;
  const current = candidates.get(item.source.id);
  if (!current || current.kind !== item.sourceKind || !item.pull || current.pull !== item.pull || !current.nodeIds.includes(item.source.node)
    || draft.patternable && current.code) return draft;
  const line = current.lines?.find(row => row.id === item.source.node && row.hash === item.source.hash);
  if (!line || line.role !== "maintainer" || current.kind === "closed-pr" && !line.writeVerified
    || squash(line.text) !== squash(item.quote) || safeRaw(line.text) !== line.text) return draft;
  const named = replacementNames(item.quote);
  if (!named || named.from !== negative.from || !sameDirection(item.norm, named.from, named.to)) return draft;
  const { from, to, article = "", noun = "", purpose = "" } = named;
  const context = negative.purpose ?? "";
  if (context !== purpose && !(context && purpose.startsWith(context + " and "))) return draft;
  const claim = "Use " + article + "\x60" + to + "\x60" + noun + " instead of \x60" + from + "\x60" + context + ".";
  if (repeatsSubject(claim, [current.title]) || safeRaw(claim) !== claim) return draft;
  const key = claimHash(claim).slice(7);
  return { ...draft, entry: { ...entry, cluster: key, claim, clauses: [{ ...entry.clauses[0], text: claim }, ...entry.clauses.slice(1)] },
    support: { ...support, key } };
}

/** An extension may refer to a different, related decision. Don't count it as
 * corroboration solely because the writer assigned it the first rule's ID. */
export function supportsEarlyReplacement(claim: string, source: string | undefined, quotes: readonly { quote: string }[]): boolean {
  if (!source) return true;
  const pair = replacementNames(source);
  if (!pair || !symbols(claim).has(pair.from) || !symbols(claim).has(pair.to)) return true;
  return quotes.every(({ quote }) => {
    const next = replacementNames(quote);
    if (next) return next.from === pair.from && next.to === pair.to;
    const names = symbols(quote);
    if (names.has(pair.to) && !names.has(pair.from)) return !/\b(?:not|never|avoid|deprecated|drop|remove)\b/iu.test(quote);
    return prohibition.exec(unquote(quote))?.groups?.from === pair.from;
  });
}
