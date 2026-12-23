import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { idsIn, corrections, nestedAgents, pathMatches } from "../nr/lib/driver.mjs";
import { tokens } from "./evidence.mjs";

export function safeRelative(rel) {
  if (typeof rel !== "string" || /[\\:\x00-\x1f*?"<>|]/u.test(rel) ||
    rel.split("/").some(s => !s || /[ .]$|^\.git$|^(?:aux|con|prn|nul|com\d|lpt\d)(?:\.|$)/iu.test(s))) throw Error("unsafe path");
  return rel;
}
export function fileIn(ws, rel) {
  const file = path.resolve(ws, safeRelative(rel));
  let p = ws;
  for (const part of rel.split("/")) {
    p = path.join(p, part);
    const st = fs.lstatSync(p, { throwIfNoEntry: false });
    if (st && (st.isSymbolicLink() || (st.isFile() && st.nlink !== 1))) throw Error("linked path");
  }
  return file;
}
export function privateEnv(d, hook, pkg) {
  const win = process.env.SystemRoot || "C:\\Windows";
  return { PATH: [path.dirname(process.execPath), "C:\\Program Files\\Git\\cmd", win, path.join(win,"System32")].join(path.delimiter),
    SystemRoot: win, SystemDrive: path.parse(win).root.slice(0,2), ComSpec: path.join(win,"System32","cmd.exe"),
    HOME: d.user, USERPROFILE: d.user, LOCALAPPDATA: d.local, APPDATA: d.local, TMP: d.tmp, TEMP: d.tmp,
    MEX_HOME: d.home, CLAUDE_CONFIG_DIR: d.claude, CODEX_HOME: d.codex, COPILOT_HOME: d.copilot,
    MEX_HOOK_BINARY: hook, NODE_PATH: pkg, NO_COLOR: "1", MEX_OFFLINE: "1", MEX_TELEMETRY: "0",
    MEX_BACKGROUND: "0", MEX_SETUP_BACKGROUND_AGENTS: "0", GIT_ALLOW_PROTOCOL: "file", GIT_NO_LAZY_FETCH: "1",
    GIT_CONFIG_NOSYSTEM: "1", GIT_CONFIG_GLOBAL: path.join(d.user,".gitconfig"), GIT_TERMINAL_PROMPT: "0",
    GIT_LFS_SKIP_SMUDGE: "1", GIT_CONFIG_COUNT: "2", GIT_CONFIG_KEY_0: "core.hooksPath",
    GIT_CONFIG_VALUE_0: path.join(d.user, "disabled"), GIT_CONFIG_KEY_1: "maintenance.auto", GIT_CONFIG_VALUE_1: "false" };
}
export function git(ws, env, args, binary = false) {
  if (env.GIT_ALLOW_PROTOCOL !== "file" || env.GIT_NO_LAZY_FETCH !== "1") throw Error("unsafe git environment");
  const r = spawnSync("C:\\Program Files\\Git\\cmd\\git.exe", ["--literal-pathspecs", ...args], {
    cwd: ws, env, timeout: 120000, windowsHide: true, maxBuffer: 64 << 20 });
  if (r.status !== 0) throw Error("git " + args[0] + " failed offline " + String(r.error ?? r.stderr).slice(0, 400));
  return binary ? r.stdout : r.stdout.toString("utf8").trim();
}
export function localFiles(ws, env, store, row) {
  if (![row.baseSha, row.headSha].every(x => /^[a-f0-9]{40}$/u.test(x))) throw Error("invalid commit");
  if (!row.files?.length || new Set(row.files.map(rel => safeRelative(rel).toLowerCase())).size !== row.files.length)
    throw Error("missing or overlapping files");
  fs.mkdirSync(ws);
  git(ws, env, ["init", "-q"]);
  for (const [k, v] of Object.entries({ "core.autocrlf": "false", "core.symlinks": "false", "core.longpaths": "true", "gc.auto": "0" }))
    git(ws, env, ["config", k, v]);
  // No remote, no fetch. Local alternates only. Any missing commit, tree or blob fails the PR.
  const objects = fs.realpathSync(path.join(store, "objects"));
  fs.writeFileSync(path.join(ws, ".git/objects/info/alternates"), objects.replaceAll("\\", "/") + "\n", { flag: "wx" });
  for (const sha of [row.baseSha, row.headSha]) git(ws, env, ["cat-file", "-e", sha + "^{commit}"]);
  git(ws, env, ["checkout", "--detach", "-q", row.baseSha]);
  let bytes = 0;
  const files = row.files.map(rel => {
    const p = fileIn(ws, rel);
    const before = fs.existsSync(p) ? fs.readFileSync(p) : null;
    const tree = git(ws, env, ["ls-tree", "-z", row.headSha, "--", rel]);
    let after = null;
    if (tree) {
      const m = /^100(?:644|755) blob ([a-f0-9]{40})\t([^\x00]+)\x00$/u.exec(tree);
      if (!m || m[2] !== rel) throw Error("unsupported PR path " + rel);
      after = git(ws, env, ["cat-file", "blob", m[1]], true);
    }
    if (!before && !after) throw Error("file absent at both endpoints");
    bytes += (before?.length ?? 0) + (after?.length ?? 0);
    if (bytes > 64 << 20) throw Error("PR too large for diagnostic");
    return { rel, before, after };
  });
  return files;
}

// Keep the raw response as well as separate text channels. The system message is for the person.
export function decode(stdout, event) {
  let obj;
  try { obj = JSON.parse(stdout); } catch { return { malformed: true, channels: [], text: "" }; }
  if (!obj || typeof obj !== "object" || Array.isArray(obj)) return { malformed: true, channels: [], text: "" };
  const h = obj.hookSpecificOutput ?? {};
  const channels = [];
  const add = (name, text, visible) => {
    if (typeof text === "string" && text) channels.push({ name, text, visible });
  };
  const denied = event === "PreToolUse" && h.permissionDecision === "deny";
  const blocked = obj.decision === "block" || obj.continue === false;
  add("systemMessage", obj.systemMessage, false);
  add("reason", obj.reason, obj.decision === "block" && event !== "UserPromptSubmit");
  add("permissionDecisionReason", h.permissionDecisionReason, denied);
  // Claude renders non-error Stop feedback here too. It can never earn pre-edit credit.
  add("additionalContext", h.additionalContext, !denied && !blocked);
  const malformed = !!(h.hookEventName && h.hookEventName !== event);
  return { channels, malformed, denied, blocked, text: channels.filter(c => c.visible).map(c => c.text).join("\n") };
}

export function summary(out, ws) {
  const { calls, read, loadedAtStart } = out;
  const fixes = corrections(calls[0]?.text ?? "");
  const delivered = [], pointers = [], ruleLines = [];
  for (const c of calls) {
    const { full, pointer } = idsIn(c.text);
    for (const [id, body] of Object.entries(full)) delivered.push({ id, at: c.tag, tokens: tokens(body) });
    for (const id of pointer) pointers.push({ id, at: c.tag });
  }
  for (const f of [...loadedAtStart, ...nestedAgents(ws, read)]) {
    const match = f.firstRead || (f.paths && read.find(rel => pathMatches(f.paths, rel)));
    if (f.paths && !match) continue;
    for (const l of f.lines) ruleLines.push({ ...l, file: f.file, moment: match ? "read " + match : "start",
      named: !!l.id && fixes.named.some(q => l.text.startsWith(q)), doubted: fixes.blanket, tokens: tokens("\n- " + l.text) });
  }
  return { trace: calls, calls: calls.length, callTags: calls.map(c => c.tag.split(" ")[0]), rc: [...new Set(calls.map(c => c.rc))],
    text: calls.filter(c => c.text).map(c => ({ at: c.tag, text: c.text })), fixes, delivered, pointers, ruleLines,
    denials: calls.filter(c => c.denied || c.blocked).map(c => c.tag), hookMs: calls.reduce((s, c) => s + c.ms, 0) };
}
