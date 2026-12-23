// Derived from nr/lib/driver.mjs. This checkout is private and single use.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileIn, git, decode } from "./practice-lib.mjs";
import { ruleFiles } from "../nr/lib/driver.mjs";
const isBinary = buf => buf && buf.subarray(0, 8000).includes(0);

// The changed region of a file as one Edit: first to last differing line.
function editRegion(before, after) {
  const a = before.split("\n"), b = after.split("\n");
  let s = 0;
  while (s < a.length && s < b.length && a[s] === b[s]) s++;
  let ea = a.length - 1, eb = b.length - 1;
  while (ea >= s && eb >= s && a[ea] === b[eb]) { ea--; eb--; }
  // A pure insertion keeps one line of context, so old_string is never empty.
  let from = s, toA = ea, toB = eb;
  if (toA < from) { if (from > 0) from--; else { toA = Math.min(a.length - 1, from); toB = toB + (toA - ea); } }
  const old = a.slice(from, Math.max(from, toA) + 1).join("\n");
  const neu = b.slice(from, Math.max(from, toB) + 1).join("\n");
  return { old, neu };
}

export function session({ hook, env, ws, sid, prompt, files, transcriptDir, commitMessage, logCall }) {
  const transcript = path.join(transcriptDir, sid + ".jsonl");
  fs.mkdirSync(transcriptDir, { recursive: true });
  fs.writeFileSync(transcript, "");
  const calls = [];
  const call = (tag, ev, extra) => {
    const t0 = Date.now();
    const r = spawnSync(hook, ["claude-code", ev], { cwd: ws, env, encoding: "utf8", windowsHide: true, timeout: 60000, maxBuffer: 64 << 20,
      input: JSON.stringify({ session_id: sid, cwd: ws, hook_event_name: ev, transcript_path: transcript, permission_mode: "default", ...extra }) });
    const raw = r.stdout ?? "";
    const record = { seq: calls.length, t0, tag, event: ev, target: tag.includes(" ") ? tag.slice(tag.indexOf(" ") + 1) : extra.tool_input?.command ?? null,
      rc: r.status, ms: Date.now() - t0, raw, stderr: r.stderr ?? "", error: r.error?.message ?? null, ...decode(raw, ev) };
    calls.push(record);
    logCall(record);
    // Replay is observational. Preserve a denied proposal and continue on fixed historical edits as a counterfactual.
    return record;
  };
  const loadedAtStart = ruleFiles(ws);
  call("start", "SessionStart", { source: "startup", model: "claude-sonnet-5-5" });
  if (prompt) call("prompt", "UserPromptSubmit", { prompt });
  const read = [];
  let n = 0;
  {
    for (const f of files) {
      if (!f.before) continue;
      const file = fileIn(ws, f.rel);
      if (!fs.existsSync(file)) continue;
      const text = isBinary(f.before) ? "" : f.before.toString("utf8");
      const input = { file_path: file };
      const id = "toolu_r" + ++n;
      call("preRead " + f.rel, "PreToolUse", { tool_name: "Read", tool_input: input, tool_use_id: id });
      call("postRead " + f.rel, "PostToolUse", { tool_name: "Read", tool_input: input, tool_use_id: id, tool_response: { type: "text", file: { filePath: file, content: text.slice(0, 20000) } } });
      call("read " + f.rel, "PostToolBatch", { tool_calls: [{ tool_name: "Read", tool_input: input, tool_use_id: id, tool_response: text.slice(0, 20000) }] });
      read.push(f.rel);
    }
    for (const f of files) {
      const file = fileIn(ws, f.rel);
      const id = "toolu_e" + ++n;
      if (!f.after) {
        // A removal: the agent deletes it with a shell command; no edit event carries it.
        if (fs.existsSync(file)) { fs.rmSync(file); }
        continue;
      }
      const existed = fs.existsSync(file);
      if (isBinary(f.after) || (existed && isBinary(f.before))) {
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, f.after);
        continue;
      }
      const after = f.after.toString("utf8");
      if (existed && f.before) {
        const before = f.before.toString("utf8");
        if (before === after) continue;
        const { old, neu } = editRegion(before, after);
        if (old.length + neu.length <= 100000 && old.length > 0) {
          const input = { file_path: file, old_string: old, new_string: neu, replace_all: false };
          call("preEdit " + f.rel, "PreToolUse", { tool_name: "Edit", tool_input: input, tool_use_id: id });
          fs.writeFileSync(file, f.after);
          call("postEdit " + f.rel, "PostToolUse", { tool_name: "Edit", tool_input: input, tool_use_id: id, tool_response: { filePath: file, oldString: old, newString: neu, originalFile: before.slice(0, 20000), userModified: false, replaceAll: false } });
          call("edit " + f.rel, "PostToolBatch", { tool_calls: [{ tool_name: "Edit", tool_input: input, tool_use_id: id, tool_response: "The file " + file + " has been updated successfully." }] });
          continue;
        }
      }
      const input = { file_path: file, content: after };
      call("preWrite " + f.rel, "PreToolUse", { tool_name: "Write", tool_input: input, tool_use_id: id });
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, f.after);
      const created = !existed;
      call("postWrite " + f.rel, "PostToolUse", { tool_name: "Write", tool_input: input, tool_use_id: id, tool_response: created ? { type: "create", filePath: file, content: after.slice(0, 20000) } : { type: "update", filePath: file, content: after.slice(0, 20000) } });
      call("edit " + f.rel, "PostToolBatch", { tool_calls: [{ tool_name: "Write", tool_input: input, tool_use_id: id, tool_response: created ? "File created successfully at: " + file : "The file " + file + " has been updated successfully." }] });
    }
    // The change is staged, then the agent commits.
    git(ws, env, ["add", "-A", "--", ...files.map(f => f.rel)]);
    const msg = String(commitMessage ?? "Change").replaceAll("\"", "'").slice(0, 200);
    call("commit", "PreToolUse", { tool_name: "Bash", tool_input: { command: "git commit -m \"" + msg + "\"", description: "Commit the change" }, tool_use_id: "toolu_c1" });
    call("stop", "Stop", { stop_hook_active: false });
  }
  return { sid, calls, loadedAtStart, read };
}


