# Private v42 experiment on frozen public Hono and Novu archives

This directory adapts ../full/run41.py, ../full/learner41.mjs and ../grading41. The script adapt42.py reconstructs these files from earlier hash-pinned sources and verifies existing adapters byte for byte. The input sources and reviewed excerpts remain in their original private locations. The program checks the original read database from an in-memory snapshot, the prior inventories and code evidence, the two archived prep hashes, public visibility, cutoffs and source repositories. It runs from a separate checkout at the same pinned revision, with Git fetch disabled, symlinks treated as files, no submodule initialization and isolated job records. The same 267 TypeScript source hashes and rc7 were used for both preflights. All live work requires the owner's authorization.

## What was checked

| Repo | Public candidates | Review threads with before / after | Recent rows available | Triage batches | Offline calls / tokens |
|---|---:|---:|---:|---:|---:|
| Hono | 917 | 96 / 40 | 34 of 65 | 13 | 0 / 0 |
| Novu | 1,178 | 318 / 159 | 31 of 65 | 26 | 0 / 0 |

The v42 plan opts into scopeReview and uses the same frozen public screened candidates, code fill, usage controls and configured mixed Claude Code agent. The independent research allowance uses 600 forecast tokens per projected norm from the original non-document census. Divide by five for observations then by three for norms, rounding each result up. Apply quoteCeiling to the forecast increment. Model dispatch remains under normal admission and recovery controls. No previous authorization or cap has been changed.

| Repo | Old estimate | Projected norms | Extra estimate | New estimate | Old ceiling | Extra ceiling | New ceiling |
|---|---:|---:|---:|---:|---:|---:|---:|
| Hono | 601,641 | 60 | 36,000 | 637,641 | 871,150 | 54,000 | 925,150 |
| Novu | 945,141 | 75 | 45,000 | 990,141 | 1,506,355 | 67,500 | 1,573,855 |
| Combined | 1,546,782 | 135 | 81,000 | 1,627,782 | 2,377,505 | 121,500 | 2,499,005 |

Research forecasts exclude measurement and grading. The preflight verified only the first model-free batch, with the quoted and prepared scopeReview flag and both forecast and ceiling checked. These are historical development fixtures with source gaps. No fresh GitHub collection, GitLab run, later-review holdout or competitive evaluation is implied. The old data, job and clock assumptions do not resolve source currentness. Keep absolute accepted counts, active-note precision, omissions, duplicate cards, stale evidence and runtime separate.

## Offline verification

    python -B verify.py

This checks both receipt pins, job and candidate inputs, scripts, source module hashes and historical blinded panel receipts. The previous v35 pool contributed 123 distinct Hono cards from 126 rows in 24 receipts and 268 Novu cards from 269 rows in 50 receipts. Historical reuse requires the exact card fingerprint and the original rubric, source and receipt hashes. The two grading agents receive anonymous, shuffled public excerpts and the unchanged rubric. The secondary comparison uses the hash-pinned historical reversal study. Its counts are diagnostics.

## Owner-only commands

Run one job at a time after approval. Use resume instead of run for the same project only if the interruption is resumable. Run the grading plan after completion. The grading plan prints the number of new panels. The two grading run commands require separate approval. For the second project replace hono with novu throughout.

    python -B run42.py run hono --authorize
    node grade.mjs plan hono v42 reuse
    node grade.mjs run hono v42 reuse codex --authorize
    node grade.mjs run hono v42 reuse claude --authorize
    node grade.mjs score hono v42 reuse
    node compare.mjs hono v42

Claims depend on the actual completed job and evaluated panels. Passing this preflight establishes that the planned job accepts its inputs and the historical grade records verify.
