# Offline delivery regressions

The combined candidate preserved every host response on the 37 saved read windows after normalizing receipt markers. The ten paired development questions showed one additional useful answer on each host. Three Codex deadline warnings prevent treating its two missing lines as an improvement. A later diagnostic on the corrected binary returned both lines in the single affected group.

## Versions and inputs

| Run | Native SHA-256 | Coverage |
|---|---|---|
| Prior current | `f621a3f65bd73b0393cb5d935bab9571a86d49961df480ed9d7ef4c04d5492f9` | [Prior paired questions](../../impact-15/fresh/current/summary.json) and [prior saved windows](../../impact-15/edits/run4/results.json) |
| First candidate | `7defc5b485d97545d71fcc3d502346740b216f06063ff18c84dd813e19fa73c8` | 180 question events plus 333 window events |
| Corrected final | `4696dda85f62151d4f8d05e865080d56a8af6f1a5c5544b5c7881a1e9fd006e5` | 72 question events for Novu Codex only |

These are development fixtures at the local Hono and Novu pins. The same host-specific payloads, prompt text, content, production deadlines, qualifiers and source notes were used each time. Each group got a new private home. The comparison excluded only the private transcript path from payloads. Output comparison normalizes the per-session MEX marker, with unrecorded markers and warnings retained separately in [compare.json](compare.json). The final diagnostic normalizes receipt IDs only. These local native replays made no external requests or model calls.

## Ten question pairs

Each pair used a relevant prompt and a nearby control for the same file window. The existing frozen labels credit the complete, directly relevant note body. A target false alarm means the target appeared on the control. A target-clean pair has a hit on the positive and no target line on the negative. It can contain unrelated advice.

| Run | Hits | Target false alarms | Target-clean pairs | Visible learned lines |
|---|---:|---:|---:|---:|
| Prior current, each host | 6/10 | 3/10 | 3/10 | 16 |
| Candidate Claude Code | 7/10 | 3/10 | 4/10 | 17 |
| Candidate Codex | 7/10 | 2/10 | 5/10 | 15 |
| Prior current, Novu Codex subset | 5/9 | 3/9 | 2/9 | 13 |
| Corrected final, Novu Codex subset | 6/9 | 3/9 | 3/9 | 14 |

The additional credited line on both hosts is Novu PR #12933, recommending Vitest for unit tests in packages and libraries, task `428a3542ecb9d0e3`. No previously credited answer disappeared. All 40 candidate sessions had recorded starts. The prior current Novu Claude group had two startup warnings and one unrecorded marker. [Candidate summary](fresh/summary.json) and [scored Codex traces](fresh/scored-codex.json) preserve all output.

The first candidate Novu Codex capture logged three PostToolUse record-commit deadlines. Compared with candidate Claude Code, `34b60f8378de9508` lacked an off-target #13738 line, `3721a717e05c6818` lacked a #12353 target false alarm, and `8c74b23d285d7303` had no learned-line change. Task `ca88e135600ed27f` also returned a person-facing timeout diagnostic on UserPromptSubmit. No permission or input changes surfaced.

The separate [final diagnostic](finalrepeat/audit.json) ran after other activity quieted, once, retaining the original traces. All 18 starts had receipts. All 72 events completed without a hook warning. The 18 learned-line arrays agreed with those of the first candidate's Novu Claude group. Against prior current Novu Codex, 71 of 72 normalized replies matched, with the sole change the Vitest result. Against first candidate Codex, the two missing lines reappeared and the timeout diagnostic disappeared. Both the binary and machine activity changed. This comparison cannot isolate their effects. Do not merge this subset with earlier data to claim a complete final-binary run.

Two concise lines from a single #13738 note did not pass both saved source reviews. They appear in prior current, candidate Claude Code and the final Novu Codex diagnostic and earn no credit. The useful gain neither adds nor resolves that exposure.

## Twenty restoration windows and seventeen targeted reads

[First candidate results](run1/results.json) contain the same learned text arrays for both hosts on all 37 windows. Against the prior current run, each host returned the same seven lines across twenty restoration cases and thirteen lines across the seventeen probes. All 333 normalized replies matched. Receipt actions, forms, moments, entry IDs and permissions matched. There were no startup or read warnings here. This checks delivery only and does not measure code quality.

Four Novu Codex receipt detail fields differed. For case50 and case60, verdict and inputs_hash were empty at delivery. The final SQLite verdict rows held the same inputs hashes as the prior current run. The preloaded checkout starts with uppercase C and the hook lookup uses lowercase c. Both keys exist in the saved ledgers. The effect of this casing on timing was not established. For novu-0-1 and novu-0-2, rule_cursor was one lower. The candidate journal lacks the earlier typed row for case51 that appeared in the prior journal. These differences are kept in the evidence. There is no proof of a specific cause.

## Audit trail

The [paired question runner](fresh-native.mjs), [scorer](audit-fresh.py), [window runner](current.mjs), [comparison](compare.py), [diagnostic runner](final-only.mjs) and [diagnostic scorer](audit-repeat.py) retain the original inputs and reference checksums. The source trees and notes remained unchanged. See [TIMING.md](TIMING.md) for the separate startup fixture and its preload differences.

| File | SHA-256 |
|---|---|
| compare.json | `16c6cd3ec327d92bfe7d8d5c33a600aab9780655f98692401794e4adcd51176c` |
| fresh/summary.json | `a05f7a79a79e0d299a3260370af37ace4c25435857d09631dfa0638e56fdeba8` |
| run1/results.json | `b63d1418f048e7b3627796d1b59af6bf0a5ca907eebc1ca266e9e36c88f7cba3` |
| finalrepeat/audit.json | `cbc1c5f7d4561e729b055ad38f28fefa2a366de0c396d2ba4757f93043e8c16a` |
