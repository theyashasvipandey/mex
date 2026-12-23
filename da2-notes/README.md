# da2 notes (Learn Deeper, OSS-98)

Saved from `C:\mex-test-tmp\da2` on 23 December 2026, before that folder (20.9 GB, 486,638 files) was deleted to free disk space. Folder layout is unchanged, so relative links between saved files still work.

Start with [STATE.md](STATE.md), then [HANDOFF.md](HANDOFF.md). The latest reports are [ready-16](audit/ready-16/REPORT.md), [night-16](audit/night-16/REPORT.md) and [outcome-16](audit/outcome-16/REPORT.md). All three say to hold the release or leave it open.

## Product source: read this before cleaning up further

Later versions were uncommitted edits on top of `d13c12fe` (tip of local branch `da2/verify-delivery` in `C:\Users\yasha\MEX\mex`). Their checkout, `da2\join`, was already gone. No other copy was found, so these may be the only ones:

- `audit/night-16/source-final.zip`: matches all 70 files recorded in that audit's `sources.json`
- `audit/ready-16/release-source.zip`: source from the last assessment
- `audit/ready-16/v42-measured.zip` and the `.patch` files beside it: later experiments
- `audit/outcome-16/v38/`: v38 source tree

## Audits

| Folder | Subject |
|---|---|
| [ready-16](audit/ready-16/REPORT.md) | Release assessment. Hold the release; keep the v40 writer |
| [night-16](audit/night-16/REPORT.md) | Overnight release review. Keep for integration review; hold the release |
| [outcome-16](audit/outcome-16/REPORT.md) | Whether a past review prevents the next mistake. Relevant instruction delivered in 5 of 7 tasks, up from 1; repairs flat |
| [startup-16](audit/startup-16/README.md) | Windows hook startup. Still misses the timing target |
| [impact-15](audit/impact-15/REPORT.md) | How often advice changed a correct edit. Keep v38 |
| [advance-15](audit/advance-15/REPORT.md) | v37 writer, review recovery and read hook |
| [serve-15](audit/serve-15/REPORT.md) | Delivery. 19 of 52 questions got a relevant instruction, up from 12 |
| [preserve-15](audit/preserve-15/REPORT.md) | v35 extraction and source checks |
| [decisions-15](audit/decisions-15/protocol.md) | Decision survival under the v33 gate |
| [hono-novu-14](audit/hono-novu-14/diagnosis.md) | Hono and Novu against beta 2. Pass rate up 5.7 points, passing entries down 40% |
| [decision1](audit/decision1/README.md) to [decision5](audit/decision5/report.md) | When project history changes an agent's decision |
| [next1](audit/next1/report.md) | What MEX knew against what reached the agent |
| [round2](audit/round2/README.md), [third](audit/third/README.md) | Earlier development comparisons |
| [practice report](audit/practice-report.md) | Practice runs |

## Not kept

Replay databases (`.db`, 10.7 GB, plus two zips of them), cloned test repos, built binaries, `node_modules`, files over the size limits, and text files buried deep in per-run folders. Links to those, and to `join`, `design`, `progress` and `scratch`, no longer work.

`MANIFEST.sha256` lists the hash of every saved file.
