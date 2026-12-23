# RC5 quiet compatibility replay

One serial run, 16 December 2026. 450 hook events across 100 fresh sessions, 15 separate homes and two host formats. All 100 starts recorded. All 172 ordered receipts passed the readback checks. No RC5 deadline, hook error, blocked operation, input rewrite, malformed output, process error or mismatch between learned receipts and visible advice. The harness emitted Node's SQLite experimental feature warning. The older comparison input contains one prompt deadline for novu-f1a09. The RC5 capture includes no such entry.

## Results

The hosts agreed on all counts. Each pair is counted once. Columns give prior and RC5 results. A clean pair means a complete target on the positive and no target on the negative. The stricter last column requires no learned line on the negative.

| Set | Pairs | Exact hit | Target on negative | Clean pair | Clean with empty negative |
|---|---:|---|---|---|---|
| Repairs | 7 | 5 → 5 | 1 → 1 | 4 → 4 | 4 → 4 |
| Transfer | 8 | 5 → 6 | 2 → 1 | 3 → 5 | 3 → 5 |
| Earlier development questions | 10 | 7 → 7 | 3 → 3 | 4 → 4 | 3 → 3 |
| Total | 25 | 17 → 18 | 6 → 5 | 11 → 13 | 10 → 12 |

446 of 450 responses matched the archived reference after normalizing only random MEX block identifiers. Two Novu transfer questions changed on both hosts. The first unit-test executable question b226ec4488ed7fa7 gained the complete #12933 Vitest line. The CLI pagination control af6f29474a60ee6b lost #12894 and #13076. Those four events also account for all changes to ordered delivery receipts. As before, hosts differed only in the order of the same two lines for transfer 1dc507d4dfdd1754.

The sole difference from [RC3](../PRIMARY.md) in the 100 paired rows was restoration of #11753 on Novu Codex 70771731a14255a9. RC3 recorded a deadline there. This quiet replay cannot estimate the frequency of deadlines under load.

[RC5 executable](../../rc5.exe) SHA-256 `9398fda681ac5bed1c3b15018e4b63c679a9534755c685094517738ee4a68798`. The [plan](plan.json) binds the driver, archived snapshot references and recorded commands. The [comparison](comparison.json) SHA-256 is `8cb04b0f7bb61ec42fb1772fd2fa5b90c454423d63d847daab73513a84d29b28`. Run `python -B readback.py` in this directory to recheck stored hashes without running hooks. Prior repairs and transfer are from outcome-16 final 4696dda8. The previously recorded ten development questions use 7defc5b4 except for the corrected Novu Codex group on 4696dda8. The replay used normal deadlines, no signed-in client and no network. These are historical development examples. They do not establish task success.

## Independent selector check

[The read-only verifier](../../retention/ext-rc5-check.py) checked the archived [388-row summary](../../retention/ext-alt-named-summary.json), both overlays, input hashes and output files against the applied source. No selector tests were rerun. The applied task_read.go SHA-256 `e975185f86d92a7d6b75c3f7bd93953b3cbaf8d2bd5edca7e32c56ab59f9e8ba` equals the exact archived selector. Its other two delivery sources and three shell parser file hashes also matched. The earlier 336 results are byte-identical to RC4. In the 52 edit and control reads, 18 candidate membership changes covered the same nine changes per host. No prefix changes or survivor reordering occurred.

Across the 13 paired edits per host, nominated positive eligibility moved from 7 to 8 and negative target exposure from 6 to 4. Pairs with a target on the positive and zero candidates on the negative moved from 1 to 4. RC5 restored the h07 developer-warning rule and removed both h07 negative reminders. h08's positive also gained developer-message guidance and an additional ternary-expression reminder with unclear relevance. h01 lost secondary import guidance on the positive. These are pre-packing changes on tasks used during selector development. They count separately from the native replay above and from the original frozen solver comparisons.
