# MEX decision pilot · local reproduction

Start with the [decision report](C:/Users/yasha/MEX/reports/MEX%20decision%20pilot.md) and [one row per session](sessions.csv). This is a private development experiment dated 14 December 2026. The trial data contain public source snapshots and model replies. No product build, held-out evaluation or production hook is part of this directory.

## What was fixed and what was learned later

- [Main protocol](PROTOCOL.md) preceded all scored starts. [OpenTelemetry](frozen/otel.json), [Paparazzi](frozen/pap.json) and [SQLFluff](frozen/sql.json) have separate precollection freezes. Each records exact input, model assignments and order, grader and source file hashes, expected opening range and rendered payload hashes. Schedules are visible in these files. Do not give them to an independent reviewer.
- [Cue protocol](CUES.md) and [cue freeze](frozen/cues.json) preceded the 16 additional sessions. This exploratory design followed the first masked OpenTelemetry review. The primary 48 were unchanged. The four sessions in each host and task with the HTTP routing control all receive silence. The cue follow-up changes the generic reminder independently.
- The condition key was held outside the grader. Automated checks operate on tag-named files in blind/. The review of flagged answers was masked by file name and contents, with some possible clues in wording. The same investigator wrote the harness and report. See the [GenAI](otel-review.md), [Paparazzi](pap-review.md) and [SQLFluff](sql-review.md) reviews. Additional extraction of one intact JSON object surrounded by progress prose or a code fence is post hoc and never replaces a primary grade.
- Setup probes appear in sessions/marker*. The reserved server name caused three Claude setup failures. An earlier Codex check succeeded. Both final marker4 probes used the same working name and pinned model settings. No setup probe enters a score.
- [Historical join](history.md) and the two exploratory discovery scripts are separate, retrospective work. The source scanner was informed by this development set. A top-of-file matcher cannot certify a policy or detect every subsequent reversal.
- [OpenTelemetry checks](otel/METHOD.md), [Paparazzi model](pap/README.md) and [SQLFluff engine](sql/README.md) define the task-specific limits. Public code is pinned by Git object. The SQL experiment uses the local k5 source at ea37df81 and local dependencies. The generated solutions were never imported or executed.

## Recheck locally without calling any model

Run from this directory using Node 24 and Python 3.14 on the original machine. Keep the sibling development assets in place. These commands reuse saved replies and compare results against existing files. Missing derived files are reconstructed. None invokes a model CLI.

~~~powershell
node blind.mjs otel retest
node blind.mjs pap retest
node blind.mjs sql retest
node cue.mjs grade
node sensitivity.mjs
node replay.mjs
node historical.mjs
python -B lookup.py
python -B lookup2.py
node sizes.mjs
node summarize.mjs
node verify.mjs
~~~

The held-out sets are unnecessary. The blind retest passes only id, answer, materialized files, reads and searches to a grader. Non-JSON answers fail before the grader. The context service can replay the exact sequence of successful requests. The logs omit arguments for invalid requests, so a missing file is reproduced using a sentinel and cap errors preserve their positions. The replay checks successful payload hashes, failed-call messages, and every logged event. A hash is a consistency check, not an external timestamp or cryptographic attestation of the provider backend.

## Reading the data

[Results](results.json) records aggregate measures and checksums. [Session table](sessions.csv) has no prompts, source text or free-form responses. Each tag maps to a local payload and score in blind/. Detailed joins for [OpenTelemetry](otel-joined.json), [Paparazzi](pap-joined.json), [SQLFluff](sql-joined.json) and [cue checks](cues-joined.json) contain pointers to the corresponding hashes.

- A, B, C, D mean encouraged search, a locator, source evidence and a scoped recommendation. In the additional block N omits the explicit cue, R moves it into the tool result, O omits the review history and H adds that history. O and H have no explicit cue. Agent system conventions remain common.
- success tests an exact, materializable submission against the frozen task grader. strict also requires compliance with the requested call count. recovered allows a single independently extracted JSON object. No edit is repaired. functional is a separate lane-behavior flag on Paparazzi.
- calls counts attempts. admitted counts at most the first fourteen including invalid paths. successful counts non-error results. over marks a request after the cap. post records the second block on the controlled read. It is not evidence of attention. direct marks a subsequent read spanning the notice, review history, or relevant inherited SQL lines. searchHit records a matching search result. Neither proves understanding.
- input includes cached and cache-creation tokens reported by the CLI. cached is the read subset. output uses the reported total without adding reasoning twice. seconds is per-start wall time rounded to the nearest second. Token counts are provider-specific. There is no inference of money or lifetime maintenance savings.
- Full client settings are in runner.mjs. Some provider-specific defaults remain. Sonnet's response records its model identifier. The Codex CLI reports usage and activity, with the requested model pinned in its launch parameters. The run cannot independently verify provider-side routing or hidden defaults.

Do not rerun collection in place. The original freezes, raw plans and responses are write-once. A replication needs a fresh lab, fresh randomized keys, separate credentials authorized by the operator and new sources or variants for a generalization claim. No recommendation in this study authorizes automatic publication of raw source text.
