# RC7 native delivery replay

One serial, first-attempt replay of public development fixtures in 28 isolated homes. The stock graph job was active. This is a retrospective compatibility check. It supplies neither a timing estimate nor a new sample of solver performance.

## Evidence

- [Locked inputs](locked.json) bind the five drivers, two offline checks, 238 archived pins and 11 serialized runs. [Launch plan](plan.json) binds executable SHA-256 `0a0e1a579534d18df6076b6108b9a92066acc55505fc4969a37737eee0d33ae3`. The executable and original input hashes were checked before and after the calls.
- [Historical comparison](comparison.json) reproduces the original legacy audit against the outcome-16 controls. Its prior ten-pair sample uses 7defc5b4 except for Novu Codex on 4696dda8. [First-run response check](report.json) instead compares directly to RC5 for legacy, RC6 for the later samples. SHA-256 `fc64412c3a4dc1338606b204313c50a093398da7cfbec1e0006e1c5598e3a00f`.
- [Original target and treatment readback](metrics.json) verifies the full pinned target words plus h12 solver reuse. SHA-256 `fcf3bd0553d783ea10d6dbd14146f5986f789e9c48eab9151b0f49d58aa865d9`.
- Hooks ran with ordinary product deadlines, empty transcripts, isolated user, app and MEX directories, local Git reads, networking and agent setup disabled in the harness. The shell snippets remained event data. All edits to observation timestamps used the original snapshot rule on copied databases only. Each exposure cohort retained the original case order, host formats and positive/negative requests. No clients, model calls, submissions or new grading were run. Node emitted its experimental SQLite warning.

## Results

Each pair is counted once per host. Both hosts give the following counts. A clean pair requires the target on the positive and no target on the negative. The last column requires zero learned lines on the negative as well.

| Sample | Pairs | Positive with target | Negative with target | Clean | Clean and empty |
|---|---:|---:|---:|---:|---:|
| Legacy repairs RC5 and RC7 | 7 | 5 | 1 | 4 | 4 |
| Legacy transfer RC5 and RC7 | 8 | 6 | 1 | 5 | 5 |
| Legacy development RC5 and RC7 | 10 | 7 | 3 | 4 | 3 |
| h01–h13 RC6 | 13 | 8 | 4 | 4 | 4 |
| h01–h13 RC7 | 13 | 8 | 1 | 7 | 5 |

All 450 legacy responses match RC5 after normalizing only the random MEX block ID. Ordered ledger fields match. Legacy event payloads match after ignoring the private transcript directory. RC6 recorded response data without the full event payload. The adapted, hash-pinned original drivers preserve the event builder and now save payloads.

Across 684 events in 152 sessions, 677 responses matched their immediate controls after block-ID normalization. The seven differing responses account for all seven changes to ordered receipt lists. RC7 recorded 152 starts, 417 ordered delivery records and 160 visible learned lines. There were no hook errors, denied operations, rewrites, malformed responses or unmatched learned receipts. Per-entry eligibility verdicts and their input hashes match RC6.

Each host lost four negative lines. h05 now has no learned advice, h10 retains two other lines and h13 retains one. Negative volume fell from 21 lines to 17 per host. The only positive change from RC6 was an extra off-target h12 line on Codex, already present on Claude Code. RC6 had recorded a Codex PostToolUse record-commit deadline there. RC6 also recorded one Claude prompt deadline on h13. These are observations under different runtime conditions. Neither catch-up nor a measured speed change can be attributed to the selector from these data.

Both hosts still miss h04, h06, h09, h11 and h12. The h03 control still receives its nominated rule. The strict text-equality flags in report.json are preserved. All are h03, where the pinned claim is followed by its original explanatory sentence. The full note hash and exact body match on both arms and hosts. The archived metric asks for the complete claim and target ID in the same line. Under a claim-only equality check the hit count would be 7/13 on both arms. The legacy host ordering difference persists on one transfer positive. h03 differs in line order and the placement of a PR label between hosts. Its learned ID sets agree.

## Solver reuse

All 26 positive raw advice arrays from h01–h13 match RC5 exactly. The h12 Codex advice also matches the earlier expanded treatment. The [archived receipt](../../night-16/sessions/wide-codex-expanded-h12/receipt.json) binds the same project context, prompt SHA-256 `441a9195d59e506fa8b3d3b5012308248723a03249c011ccb3918903df625523` and the sole answer SHA-256 `0a4390a3fcf76e390344a757b15ab1711ef983ee6e41200a8f5d0d7daa34705b`. Syntax, smoke and all seven bounded checks passed. RC5 had reused that very submission. Count this once as historical evidence. The correct patch does not establish usefulness of the off-target SDK reminder.

## Verification

The original launch was `python -B run.py --prepare` then `python -B run.py --run 0a0e1a579534d18df6076b6108b9a92066acc55505fc4969a37737eee0d33ae3`. The adapter refuses to overwrite any previous run. To recheck the preserved evidence without launching native events, run `python -B check.py` and `python -B metrics.py` from this directory. All first-run files, including the stricter claim-equality flags, are retained. Disk use was about 1,194 MiB.
