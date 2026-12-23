# Startup comparison and fixture boundaries

These are development measurements on a shared Windows host. No release benchmark was changed. [Raw starts](../starttiming/run1/calls.jsonl), [plan and binary pins](../starttiming/run1/plan.json), [ledger checks](../starttiming/run1/verified.json) and [results](../starttiming/run1/results.json) are saved. The result file's SHA-256 is `7c0b8fa727f71d3d9f08a50aea9e54090a7d6de3c05f37300094eec7bb51137a`.

## Setup

A is the preserved impact-15/current.exe. B is the startup-only build, frozen before selector work. Both use Go 1.27.0, Windows amd64, production budgets, no CGO and trimmed paths. The B build used `go build -buildvcs=false -trimpath -o ... ./cmd/mex-hook` in native. delivery/task_read.go matched the v38 snapshot on both sides of that build. The later combined candidate and corrected final binary were outside the timing run.

Both arms began with byte-identical copies of the same clean indexed serve-15 inputs, including 48 Hono and 142 Novu files from the qualified v35 trial inventory. Each copy had its own location path and started without hooks.db. Each arm ran its matching native check-stage once before measurement. Staging and source validation were outside the timed interval. The first measured event was a real new session in each home. No artificial stress, synthetic lock, warmup event, live client or service was used. Within each repository and host, the two independent homes persisted between starts. Their ledgers, file caches and pending-work files could accumulate. This was a series of new sessions over pre-indexed repositories, not fresh installs or single-process replay.

Four combinations of repository and host rotated between 14 rounds. Each combination ran A, B, B, A serially for 28 launches per cell, with 65 ms between exits and the next launch. Session IDs and empty transcript paths were unique. Each sample measures wall time around the synchronous native process launch through exit. Timings include process creation. Normal host scheduling and file-cache variation remain. Ranks are nearest-rank, so p95 is the second-slowest of 28. The first observations remain in the headline numbers.

| Repository and host | A p50 / p95 ms | B p50 / p95 ms | A / B p95 after first ms | Matched receipts A / B |
|---|---:|---:|---:|---:|
| Hono Claude Code | 230 / 438 | 214 / 379 | 438 / 379 | 27 / 28 |
| Hono Codex | 223 / 410 | 210 / 592 | 410 / 350 | 27 / 28 |
| Novu Claude Code | 287 / 2433 | 250 / 3662 | 640 / 383 | 26 / 28 |
| Novu Codex | 269 / 463 | 257 / 608 | 421 / 465 | 28 / 28 |

B finished faster in 88 of 112 pairs. Its median fell in all four comparisons and its inclusive p95 rose in three. The two longest Novu Claude Code launches for each build were its first two. A's longest launch took 10.18 seconds and returned an empty object. B's longest took 7.54 seconds and delivered its brief. One run cannot establish the cause.

All 224 processes exited cleanly. A logged six deadlines plus one later recovery diagnostic on six calls. Three starts used the unrecorded marker and one showed no text. B logged no errors and recorded all 112 markers. With only marker values removed, the 111 shared visible texts matched, and all 108 shared recorded sessions had equivalent receipt contents. All nonempty briefs carried the same default instructions and save line. No individual advice item was sent on startup.

## Applicability of the later working-set guard

Neither repository's saved ready.json file manifest included a projects/<id>/working-set cache. All eight isolated homes still lack this cache and each has only one working-set request, with background work disabled. In the saved 224-session verification the only delivery surface is `start-brief`, and the only receipt entry is `mex:start-brief`. In native/workset/workset.go, Read returns nil for a missing cache. In native/brief/brief.go, lines 844–854, Folder is assigned only for a nonempty working-set scorer. The final guard on start.Folder == nil therefore keeps this fixture on the same path. No timing claim extends to a repository with a competing working-set brief.

## Differences from the regression replays

The paired questions and startup measurements copy the staged inventory plus index from serve-15. The 37 restoration/probe windows instead start from their own isolated publication cohort, restore the same pinned ordinary proof rows and reviewed statuses as impact-15/edits/run4, and reuse the archived index. Each replay stages its own database before user events. No old hooks.db is transplanted. Existing v35 qualifiers stay in force. File sets, paths, script hashes and command-line handling are in [run.mjs](../starttiming/run.mjs), [fresh-native.mjs](fresh-native.mjs) and [current.mjs](current.mjs).
