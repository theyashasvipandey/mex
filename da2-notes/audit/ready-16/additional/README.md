# Public GitHub development fixtures for v41

These two projects already belonged to the November development benchmark. Their public Windows dry-run archives provided extra projects with hundreds of retained discussions and no completed learning job in either input database. Their use here supports a transfer diagnostic. It cannot certify a fresh independent comparison, W3, GitLab support, reviewer coverage on later PRs, a competitive lead or a general precision rate.

## What is frozen

The approved roots for these inputs are the two named trees under da2/dev/repos and the corresponding public read snapshots under da2/dev/homes. See da2/dev/RUN.md and da2/reports/dev.md for the old dry runs. Each original database was opened immutable and read only after checking its hash, integrity and a missing or empty WAL. The loader selects only the review-read rows. No saved grade, key, private task, output from a historical agent session, sealed sample or GitHub client is needed. The original commit object stores supply read-only Git alternates. Each private checkout has no branch refs and points at the pinned commit. Fetches, lazy fetches, telemetry, Git hooks during setup and user Git configuration are disabled. Never copy this folder into the public tree. Raw public discussion archives stay local.

| Measure | google/xls | opensandbox-group/OpenSandbox |
|---|---:|---:|
| Pinned date UTC | 22 May 2026 | 22 May 2026 |
| Listed pull requests | 2,045 | 693 |
| Listings excluded for a later update | 2 | 71 |
| Archived public discussion rows | 233 | 563 |
| Rows retained after exclusions | 231 | 496 |
| Screened candidates | 744 | 778 |
| Review threads | 297 | 275 |
| Before / after code available | 260 / 26 | 260 / 17 |
| Acted on | 10 | 2 |
| Remaining recent inputs | 65 | 65 |
| Current production estimate in tokens | 479,644 | 462,292 |
| Current production ceiling in tokens | 782,128 | 771,783 |
| Offline triage batches reached | 10 | 10 |
| Model calls during preparation | 0 | 0 |

The archive clocks end just before midnight UTC on 22 May 2026. Preparation excludes entire PRs where the saved listing changed too late and any row with a later timestamp in its contents. It checks item dates, PR update versions, project source and visibility. The quote uses the same public 18-month window and the pinned head as the default head. Current planHarvest and previewHarvest recompute the forecast and admission inputs with Claude Code mixed setup, fresh knowledge, no issues trial, no session inputs and no network. A repeat reproduced the screened rows exactly, reusing the random inventory ID for comparison. Current fillReviewBatch runs on the original offer groups in order. The untouched recent inputs include header-only rows. Review text and code go through the product's privacy and author checks. Gaps include limited pagination, author access that could not be proven, local historical and reviewed blobs that were not present, and one 2,000-commit cap. An original review can carry context collected after its timestamp, including author permissions. The snapshot is an approximation of the past.

The model-free smoke test uses the same post-read pipeline adapter as a live job and a separate record. It ends immediately at triage after validating reuse, version 41, all ten batches, zero usage and zero model calls. It cannot assess a completed job, spend, rule quality or stale delivery. The first exploratory prepared.json and check-xls directories omit the original recent inputs. Ignore them. The frozen runner requires prepared41.json and the check41 receipts. It verifies the current 266 module hashes, native binary and scripts. The preloaded clock is set just beyond the archival cutoff for a new job. A quota resume follows the original live runner's clock behavior. The git worktrees must remain clean and the production modules unchanged. The loader is adapted from ../full/learner41.mjs. See adapt.py for the exact changes, including preserving rather than reconstructing the initial offer's recent rows and using the actual offer review groups.

## Offline verification

From this directory run the following to verify the manifest, original archives, prepared counts, first-batch receipts, rubric and two-family assignment. This does not run a model or read a live job.

    python -B verify.py

To recheck the candidate census against the preserved read, run the following with the corresponding project name. Each command refuses to overwrite changed evidence.

    python -B prepare.py xls
    python -B run41.py prepare xls
    node grade.mjs check xls

## Commands reserved for the run owner

The owner can start one separately approved learning run at a time from this directory. Use xls first because it has more after-code and review action evidence. For a paused run, substitute resume for run only after inspecting its reason. The command below uses the existing consent and ceiling controls. An estimate does not include grading. No model authorization is implied by this file.

    python -B run41.py run xls --authorize
    python -B run41.py run opensandbox --authorize

After completion create the anonymous panel plan offline and inspect its size. Use the same project in all four commands. The two middle commands make live calls and require separate authorization. The last one scores stored receipts. grade.mjs will preserve incomplete panels without treating them as passes or replacing completed replies.

    node grade.mjs plan xls
    node grade.mjs run xls codex --authorize
    node grade.mjs run xls claude --authorize
    node grade.mjs score xls

The judge receives the same fixed rubric SHA-256 f4f0888a3bb77e71b997d2c70742c59434893443ecd367c9fc201ac3ff4d4edb and up to 1,300 characters per excerpt. It uses screened source text, including screened recent prose only for exact source-link and quote matches. The two independent model families see fresh shuffled cards with no status, run identity or prior verdict. Unmatched quotes remain explicit. Report the active and other rows separately, with the counts of missing evidence, unresolved grades and unique cards. Joint acceptance means both families found the guidance supported and actionable. This is a source-grounding diagnostic. The judges do not run code or verify the current state of the upstream repository.
