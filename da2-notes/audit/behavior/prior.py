"""Read saved pre-cutoff practice observations and pinned blobs, offline."""
import collections
import datetime
import hashlib
import json
import os
from pathlib import Path
import re
import sqlite3
import subprocess

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
DEV = ROOT / "dev"
BOUNDARY = "2026-05-23"
PINS = {
    "insforge": "dbc0f6377284d873ac0aaa276821c3e4fc74bdff",
    "opensandbox": "f4a000d68917e64ce6394134c4935189deabca6c",
    "otel-python-contrib": "a341399765f8781ba5293f9ce4a24d77845c8c87",
}


def sha(raw):
    return hashlib.sha256(raw).hexdigest()


def git(kit, *arguments, grep=False):
    env = {**os.environ, "GIT_NO_LAZY_FETCH": "1", "GIT_TERMINAL_PROMPT": "0",
           "GIT_ALLOW_PROTOCOL": "file", "GIT_OPTIONAL_LOCKS": "0"}
    result = subprocess.run(
        ["git", "--no-lazy-fetch", "--no-pager", "-C", str(DEV / "repos" / kit), *arguments],
        stdin=subprocess.DEVNULL, stdout=subprocess.PIPE, env=env, timeout=40)
    if result.returncode != 0 and not (grep and result.returncode == 1):
        raise RuntimeError("incomplete local Git object set")
    return result.stdout.decode("utf8", "replace")


def search(kit, pattern, *files):
    raw = git(kit, "grep", "--no-textconv", "-nIiE", pattern, PINS[kit], "--", *files, grep=True)
    matches = [line.removeprefix(PINS[kit] + ":").split(":", 2) for line in raw.splitlines()]
    return {"pattern": pattern, "files": list(files), "matches": [f"{f}:{n}" for f, n, _ in matches]}


def source(kit, file, line, expected):
    raw = git(kit, "cat-file", "blob", PINS[kit] + ":" + file)
    value = raw.splitlines()[line-1]
    if expected.casefold() not in value.casefold():
        raise ValueError(f"unexpected evidence {kit} {file}:{line}")
    return {"file": file, "line": line, "lineSha": sha(value.encode())}


def saved(kit):
    db = DEV / "homes" / kit / ".mex" / "record.db"
    wal = Path(str(db) + "-wal")
    if wal.exists() and wal.stat().st_size:
        raise RuntimeError("live WAL")
    conn = sqlite3.connect(db.resolve().as_uri() + "?mode=ro&immutable=1", uri=True)
    try:
        rows = list(conn.execute(
            "SELECT payload, norm_id FROM learning_observations "
            "WHERE forgotten = 0 AND at < ? ORDER BY id", (BOUNDARY,)))
    finally:
        conn.close()
    decoded = [(json.loads(payload), norm) for payload, norm in rows]
    if any(o["at"] >= BOUNDARY for o, _ in decoded):
        raise ValueError("post-cutoff observation")
    return decoded, sha(json.dumps(rows, ensure_ascii=True, separators=(",", ":")).encode())


def inspect(task):
    kit = task["key"].split("/")[0]
    pin = PINS[kit]
    if not any(row.split()[0:1] == [kit] and row.split()[-1:] == [pin]
               for row in (DEV/"kits.txt").read_text().splitlines()):
        raise ValueError("pin mismatch")
    when = datetime.datetime.fromisoformat(git(kit, "show", "-s", "--pretty=%cI", pin).strip())
    if when.astimezone(datetime.timezone.utc).isoformat() >= BOUNDARY:
        raise ValueError("post-cutoff pin")
    binary = (DEV/"results-r5m"/kit/"entries.json").read_bytes()
    raw_trace = (ROOT/task["source"]).read_bytes()
    if sha(raw_trace) != task["sha"] or sha(binary) != json.loads(raw_trace)["entriesSha"]:
        raise ValueError("trace input hash mismatch")
    entries = {e["mex"]["id"]: e["mex"] for e in json.loads(binary)}
    active = re.findall(r"\bmx_deep[a-z0-9]+\b", task["read"])
    observations, digest = saved(kit)
    report = {
        "pin": pin, "when": when.isoformat(), "entries": len(entries), "entrySha": sha(binary),
        "observations": len(observations), "observationsSha": digest,
        "byKind": dict(collections.Counter(o["sourceKind"] for o, _ in observations)),
        "matchedEntryIds": len(set(entries) & {norm for o, norm in observations if norm}),
        "delivered": [{"id": uid, "scope": entries[uid]["scope"],
                       "ref": entries[uid]["source"]["ref"]} for uid in active],
    }
    if kit == "insforge":
        regex = r"translat|introduct|locali[sz]|locale|docs/(es|zh)|agents\.insforge\.dev"
        tree = git(kit, "ls-tree", "-r", "--name-only", pin).splitlines()
        report["localePaths"] = [f for f in tree if re.search(
            r"^docs/(es/|zh(?:-Hant)?/)|(^|/)introduction\.mdx$", f)]
        report["searches"] = [search(kit, r"agents\.insforge\.dev", "*")]
        report["anchors"] = [
            source(kit, "CONTRIBUTING.md", 26, "MCP documentation"),
            source(kit, "CONTRIBUTING.md", 27, "Serverless edge functions"),
            source(kit, "CONTRIBUTING.md", 104, "unit tests for new features"),
        ]
    elif kit == "opensandbox":
        regex = r"replay|backward|retri(es|ed)|retry|resume|idempoten|opt-in"
        older = json.loads((ROOT/"v4/v4/results/opensandbox/entries.json").read_bytes())
        report["v4IdsPresent"] = len(set(entries) & {row["mex"]["id"] for row in older})
        report["searches"] = [
            search(kit, r"(retry|replay).{0,65}(request|idempoten|upstream|once)|(idempotent|forwarded|upstream|duplicate).{0,65}(retry|replay)", "*.md", "*.go", "*.py", "*.ts"),
            search(kit, r"backward.{0,10}compatib", "oseps", "AGENTS.md", "CONTRIBUTING.md", ".github"),
        ]
        osep = "oseps/0009-auto-renew-sandbox-on-ingress-access.md"
        gate = "server/opensandbox_server/integrations/renew_intent/controller.py"
        report["anchors"] = [
            source(kit, "oseps/README.md", 17, "OSEP-0009"),
            source(kit, osep, 61, "three levels"),
            source(kit, osep, 139, "Sandbox-level opt-in"),
            source(kit, osep, 152, "Missing key means no renew-on-access"),
            source(kit, osep, 364, "disabled by default"),
            source(kit, gate, 72, "get_access_renew_extend_seconds"),
            source(kit, gate, 73, "if extend is None"),
            source(kit, gate, 74, "return False"),
        ]
    else:
        regex = r"before stable|stabili|before .*1\.0|deprecat|remove.*stable|before.*stable|TODO|compatibility (code|branch)"
        report["searches"] = [
            search(kit, r"(TODO|remove|delete|drop).{0,90}(stabil|stable|1\.0(\.0)?\b)|(TODO|remove|delete|drop).{0,70}(legacy|deprecated|compatibility)|(TODO|stabil|stable).{0,60}(remove|delete|drop|compatibility|deprecation)", "*.py", "AGENTS.md", "CONTRIBUTING*", ".github"),
            search(kit, r"TODO|stabili|deprecat", "instrumentation/opentelemetry-instrumentation-logging/src/*"),
        ]
        f = "instrumentation/opentelemetry-instrumentation-system-metrics/src/opentelemetry/instrumentation/system_metrics/__init__.py"
        report["anchors"] = [source(kit, f, n, "TODO: remove this a few releases after 1.40.0")
                             for n in [986, 1000, 1017]]
    report["observationPattern"] = regex
    report["observationHits"] = [
        {"id": o["id"], "pull": o.get("pull"), "kind": o["sourceKind"], "status": o["response"],
         "explicit": o["stated_as_rule"], "linked": norm, "scope": o["scope"]}
        for o, norm in observations if re.search(regex, " ".join(
            str(o.get(field, "")) for field in ["norm", "scope", "quote"]), re.I)]
    return report


def main():
    tasks = json.loads((HERE/"keys.json").read_bytes())["tasks"]
    if len(tasks) != 3 or set(PINS) != {t["key"].split("/")[0] for t in tasks}:
        raise ValueError("unexpected task draw")
    report = {task["key"]: inspect(task) for task in tasks}
    data = (json.dumps(report, indent=2, sort_keys=True) + "\n").encode()
    out = HERE/"prior.json"
    if out.exists():
        if out.read_bytes() != data:
            raise ValueError("saved sources changed")
    else:
        with out.open("xb") as f:
            f.write(data)
    for key, item in report.items():
        print(key, item["observations"], "observations,", item["entries"], "entries,",
              len(item["observationHits"]), "hits")


if __name__ == "__main__":
    main()
