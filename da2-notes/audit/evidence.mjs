import { createHash } from "node:crypto";

const sha = s => createHash("sha256").update(s).digest("hex");
const flat = s => s.replace(/\s+/gu, " ").trim();
const idPattern = /\bmx_[a-z0-9]{6,64}\b/gu;
const pointer = /re-checking a learned rule|has a note on|MEX found a possible replacement|note being reviewed|may break a learned rule/u;
const correction = /^(?:Correction:|- ".+": )/u;
const early = new Set(["start", "prompt", "preRead", "postRead", "read"]);
const late = new Set(["preEdit", "postEdit", "preWrite", "postWrite", "edit", "commit", "stop"]);

// Reproduce items.mjs v4Learned's grade key without running a CLI or importing live product code.
// Cache lookup uses the full rendered string, then compare the actual body sans renderer metadata.
export function gradedEntries(rows) {
  const items = new Map();
  for (const { mex: m, text } of rows) {
    if (!m.id || !text.trim() || items.has(m.id)) throw Error("Invalid or duplicated learned entry");
    const bullet = m.scope.every(s => s === "**") && !m.when?.length;
    const label = m.source.label?.startsWith("Learned, trial. ") ? "[learned, trial]" : "[learned, not shared]";
    const line = flat(m.one_line), body = flat(text);
    const native = (m.source.producer === "learn-deeper" || m.id.startsWith("mx_deep")) &&
      /[.!?]$/u.test(line) && body.startsWith(line + " ") ? line : body;
    const rendered = bullet ? "- " + native : label + " " + text.trim();
    items.set(m.id, { id: m.id, hash: sha(rendered), claim: bullet ? native : body, line, label });
  }
  return items;
}

// Same estimate as nr/replay.mjs. Include all observed text independent of delivery verdict.
export function tokens(text) {
  let n = 0;
  for (const [i, part] of text.split("\x60").entries()) {
    let ascii = 0;
    for (const ch of part) { if (ch.codePointAt(0) < 128) ascii++; else n++; }
    n += Math.ceil(ascii / (i % 2 === 1 ? 2.3 : 4));
  }
  return n;
}

function moment(at) {
  const tag = at.split(" ")[0];
  return early.has(tag) ? "early" : late.has(tag) ? "late" : "unknown";
}

// V2 always runs every read before the first mutation. Reject anything inconsistent with that.
export function invalid(r) {
  if (r?.error) return "replayError";
  if (![2, 3].includes(r?.v)) return "version";
  if (!Number.isFinite(Date.parse(r.at)) || !Number.isFinite(r.clock?.offsetDays)) return "clock";
  if (!Array.isArray(r.rc) || r.rc.length !== 1 || r.rc[0] !== 0) return "hookFailure";
  if (!r.refresh || Object.values(r.refresh).some(step => step?.rc !== 0)) return "refreshFailure";
  if (r.headMissing !== 0 || !Array.isArray(r.skipped) || r.skipped.length !== 0 ||
      !Array.isArray(r.fileInfo) || r.fileInfo.length !== r.files) return "missingFiles";
  const t = r.callTags;
  if (!Array.isArray(t) || t.length !== r.calls || t[0] !== "start" || t.at(-2) !== "commit" || t.at(-1) !== "stop") return "sequence";
  const first = t.findIndex(tag => late.has(tag));
  if (!t.includes("edit")) return "noObservedEdit";
  if (!t.slice(0, first).every(tag => early.has(tag)) || !t.slice(first).every(tag => late.has(tag))) return "sequence";
  if (![r.text, r.ruleLines, r.delivered, r.pointers].every(Array.isArray) || typeof r.fixes?.blanket !== "boolean") return "missingVisibility";
  if (r.v === 3) {
    if (!Array.isArray(r.trace) || r.trace.length !== t.length) return "missingTrace";
    for (const [seq, c] of r.trace.entries()) {
      if (!c || c.seq !== seq || c.tag?.split(" ")[0] !== t[seq] || !Number.isFinite(c.ms) || c.ms < 0 ||
          c.rc !== 0 || c.malformed || c.error || !Array.isArray(c.channels) || typeof c.raw !== "string" ||
          c.text !== c.channels.filter(x => x.visible).map(x => x.text).join("\n")) return "invalidTrace";
      if ((c.denied || c.blocked) && early.has(t[seq])) return "blockedBeforeEdit";
    }
    if (JSON.stringify(r.text) !== JSON.stringify(r.trace.filter(c => c.text).map(c => ({ at: c.tag, text: c.text })))) return "traceMismatch";
  }
  let i = -1;
  for (const c of r.text) {
    if (typeof c.at !== "string" || typeof c.text !== "string") return "missingVisibility";
    if (r.v === 2 && c.text.length >= 6000) return "textLimit";
    const k = c.at.split(" ")[0];
    i = t.indexOf(k, i + 1);
    if (i < 0) return "sequence";
  }
  if (r.ruleLines.some(l => typeof l.text !== "string" || typeof l.moment !== "string" ||
      typeof l.doubted !== "boolean" || typeof l.named !== "boolean")) return "missingVisibility";
  return null;
}

function fullBody(lines, i, item) {
  const raw = lines[i].trim();
  const suffix = " (" + item.id + ")";
  if (raw.endsWith(suffix)) {
    const prefix = flat(raw.slice(0, -suffix.length));
    // Only remove a recognized label. Unverified title, prefix, altered wording or clipping fails.
    return prefix.startsWith(item.label + " ") ? prefix.slice(item.label.length + 1) : prefix;
  }
  // A hand-in is a paragraph terminated by a provenance line with a recall ID.
  if (/^Learned from /u.test(raw) && raw.includes("\x60mex recall " + item.id + "\x60")) {
    let start = i;
    while (start > 0 && lines[start - 1].trim() && !/\bmx_[a-z0-9]{6,64}\b/u.test(lines[start - 1])) start--;
    const body = lines.slice(start, i);
    if (/^Followed in \d+ of the team's last \d+ matching pull requests\.$/u.test(body.at(-1))) body.pop();
    return flat(body.join(" "));
  }
  return "";
}

export function evidence(r, items) {
  const reason = invalid(r);
  const cost = { hookTokens: 0, hookBytes: 0, fileTokens: 0, fileBytes: 0, oldLearnedTokens: 0 };
  for (const c of Array.isArray(r?.text) ? r.text : []) if (typeof c.text === "string") {
    cost.hookTokens += tokens(c.text); cost.hookBytes += Buffer.byteLength(c.text);
  }
  for (const l of Array.isArray(r?.ruleLines) ? r.ruleLines : []) if (typeof l.text === "string") {
    const line = "\n- " + l.text;
    cost.fileTokens += tokens(line); cost.fileBytes += Buffer.byteLength(line);
  }
  const occurrences = [], legacy = new Set();
  if (reason) return { reason, cost, occurrences, legacy };
  const canceled = new Set(), quotes = new Set((r.fixes.named ?? []).map(flat));
  let blanket = r.fixes.blanket, overflow = false;
  const push = (id, at, kind) => occurrences.push({ id, at, kind });
  for (const c of r.text) {
    const lines = c.text.split(/\r?\n/u);
    for (const [i, line] of lines.entries()) {
      const ids = [...new Set(line.match(idPattern) ?? [])];
      if (correction.test(line)) {
        if (/other lines in MEX's rule files may be out of date|set aside the notes in MEX-generated rule files/u.test(line)) blanket = true;
        const count = /^Correction: (\d+) more lines/u.exec(line);
        if (count && Number(count[1]) > ids.length) overflow = true;
        const quoted = /^- "(.+?)": /u.exec(line);
        if (quoted) quotes.add(flat(quoted[1].replace(/…$/u, "")));
        for (const id of ids) { canceled.add(id); if (items.has(id)) push(id, c.at, "correction"); }
        continue;
      }
      for (const id of ids) {
        const item = items.get(id);
        if (!item) { if (id.startsWith("mx_deep")) push(id, c.at, "unknownId"); continue; }
        if (pointer.test(line)) { push(id, c.at, "pointer"); continue; }
        const body = ids.length === 1 ? fullBody(lines, i, item) : "";
        const envelope = /^\[mex (?:[0-9a-f]{24}|start-unrecorded|unmarked)\]\r?\n/u.test(c.text);
        const kind = !body || !envelope ? "unverified" : body === item.claim ? moment(c.at)
          : body === item.line ? "claimOnly" : "differentText";
        push(id, c.at, kind);
      }
    }
  }
  const seen = new Set();
  for (const l of r.ruleLines) {
    if (!items.has(l.id)) { if (l.id?.startsWith("mx_deep")) push(l.id, l.moment, "unknownId"); continue; }
    if (!l.named && !l.doubted && !seen.has(l.id)) {
      legacy.add(l.id); seen.add(l.id); cost.oldLearnedTokens += l.tokens;
    }
    const text = flat(l.text);
    const suppressed = l.named || l.doubted || blanket || canceled.has(l.id) || [...quotes].some(q => text.startsWith(q));
    push(l.id, l.moment, suppressed ? "canceledFile" : overflow ? "uncertainFile" :
      moment(l.moment) !== "early" ? "unknown" : text === items.get(l.id).claim ? "simulatedFile" : "differentText");
  }
  for (const d of r.delivered) if (items.has(d.id)) {
    legacy.add(d.id); cost.oldLearnedTokens += d.tokens;
    if (!occurrences.some(o => o.at === d.at && o.id === d.id)) push(d.id, d.at, "missingText");
  }
  return { reason, cost, occurrences, legacy };
}

// Partition each objection once. A missing cache value never earns credit.
export function scoreEvent(ev, entries, grade, eventHash, pairKey) {
  if (ev.reason) return { status: "unusable", legacy: false, missing: 0, ids: [] };
  const covers = new Set(), missing = new Set();
  for (const { id, hash } of entries.values()) {
    const g = grade.covers[pairKey(hash, eventHash)];
    if (![0, 1].includes(g?.c) || ![0, 1].includes(g?.x)) missing.add(id);
    else if (g.c === 1) covers.add(id);
  }
  const hits = ev.occurrences.filter(x => covers.has(x.id));
  const kinds = new Set(hits.map(x => x.kind));
  const missingVisible = [...new Set(ev.occurrences.filter(x => missing.has(x.id) &&
    !["correction", "canceledFile", "pointer"].includes(x.kind)).map(x => x.id))];
  const unknown = ev.occurrences.some(x => x.kind === "unknownId") || missingVisible.length;
  const legacy = [...ev.legacy].some(id => covers.has(id));
  const status = kinds.has("early") ? "early" : kinds.has("simulatedFile") ? "simulatedFile" :
    kinds.has("late") ? "late" : unknown || [...kinds].some(k => !["correction", "canceledFile", "pointer"].includes(k)) ? "unknown" :
    covers.size ? "omitted" : missing.size ? "unknown" : "noCover";
  return { status, legacy, missing: missing.size, missingVisible, ids: [...covers], hits };
}

// An objection can match a rule whose general advice was judged wrong.
// Require an explicit clean wrongness grade and no missing or adverse contradiction grades.
export function cleanEarly(outcome, items, grade, events, pairKey) {
  return outcome.hits?.some(hit => {
    if (hit.kind !== "early") return false;
    const hash = items.get(hit.id)?.hash;
    return !!hash && grade.wrong[hash]?.wrong === 0 &&
      events.every(e => grade.covers[pairKey(hash, e.hash)]?.x === 0);
  }) ?? false;
}
