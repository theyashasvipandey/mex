# Frozen full-job replay

Run only after clearance for the completed repo. From this folder, use `node replay.mjs hono` or `node replay.mjs novu` separately. An explicit optional second argument beginning with `stage` creates a distinct attempt. Retain every attempt including failures. No output directory can be overwritten.

The script reads the original 10 read scenarios and 2 Hono or 4 Novu edit/control scenarios from pinned v33 traces in hono-novu-14. It checks every input and the event order against the pinned beta.2 traces. File contents use the original 180 lines and 13,500 character limits. The working tree must be clean at the same SHA with the same individual read digests and unique edit anchors. No edit is applied.

A fresh scratch home copies only the corresponding completed v34 full job. Its own notes must match results.json filenames, IDs and bodies, and remain byte-identical through index, check and replay. The offline v34 CLI stages the index with workers disabled. The v34 native binary stages checks and receives the same simulated Claude Code hook sequence. This uses no model client. Old traces and homes remain untouched.

Each stage-v34-REPO folder holds inputs.json, index.json, check.json, raw.jsonl, traces.json and mechanics.json. Mechanical read counts follow the earlier judge's marker filter after session startup. Pointers may overlap those counts. Estimated token totals cover all post-start events in the ten read scenarios. The edit/control detail separates counts for the last pre-edit event from all post-start events. Startup status, errors, timings and denials are retained independently across all scenarios. Relevance, correctness and resulting agent behavior are ungraded.
