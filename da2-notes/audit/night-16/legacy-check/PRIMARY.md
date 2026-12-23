# RC3 real-native compatibility, first run

Private development verification, 16 December 2026. **450 serialized hook events across 100 fresh sessions**, split across both host protocols. One RC3 delivery missed its deadline. [Comparison](comparison.json) SHA-256 a9b0c03b3e31a70b1e4c0af2619c673bf1cdd7ea8d9d10f7634c3c49d8b316c6. RC3 executable SHA-256 0944ccb0dc76303d7f082924a09b4a8ea213a5b344fa84c31f72ff68c0e3dff8.

## Results

Each triple counts exact full-body hits on positives, target exposures on matched negatives, then positives with the target absent on the negative. Count the same requests once across hosts.

| Set | Pairs | Prior | RC3 Claude Code | RC3 Codex | Total events |
|---|---:|---|---|---|---:|
| Historical repairs | 7 | 5 / 1 / 4 | 5 / 1 / 4 | 5 / 1 / 4 | 126 |
| Transfer | 8 | 5 / 2 / 3 | 6 / 1 / 5 | 6 / 1 / 5 | 144 |
| Prior development questions | 10 | 7 / 3 / 4 | 7 / 3 / 4 | 6 / 3 / 4 | 180 |

The stronger measure requiring a successful positive and **zero learned lines** on the negative stayed at 4/7 and 3/10 for the repairs and development questions, and improved from 3/8 to 5/8 on transfer. These are retrospective checks against development cases. They do not measure whether the clients would solve an edit.

- On both hosts, transfer b226ec4488ed7fa7 gained the complete #12933 Vitest instruction. Transfer af6f29474a60ee6b now has no advice on the CLI pagination control. Previously it showed #12894 and #13076. The removed instructions cost 49 and 61 ledger tokens, the added one cost 58. Total learned transfer lines went from 10 to 9 per host.
- Novu Codex development positive 70771731a14255a9 lost the complete #11753 reminder. The [trace](fresh/novu/codex/traces.json) first records a [record-commit deadline](fresh/novu/codex/home/.mex/hook-errors.json) exactly on its PostToolUse. The reply was empty and the ledger has no learned receipt for this session. Claude Code delivered the same instruction. The independent [selector replay](../retention/RC3.md) retained this candidate on both hosts. Other tests ran on this machine. This observation does not establish a failure rate or the cause of the timeout. Keep any diagnostic repeat separate.
- 445 of 450 raw responses matched after normalizing only random MEX block IDs. The five changes above are also the only changes in the ordered receipt fields checked. All surviving learned lines and their order stayed byte-identical within each host. Slack transfer 1dc507d4dfdd1754 still has the same two lines in opposite orders between hosts, as in the archived run. There was no other ordering difference.
- All 100 starts had a receipt. No malformed responses, blocked operations, denials, input rewrites, unmatched learned receipts or nonzero hook process exits. RC3 logged only the deadline above. The historical repair archive logged one prompt lever deadline on novu-f1a09 without a visible change. The replay harness emitted Node's SQLite experimental-feature warning.

## Evidence and limits

[run.py](run.py) creates scoped copies of the archived runners. It checks the original source manifest, drivers, snapshot references, locked files and hook hashes before and after. [plan.json](plan.json) retains exact commands, adapter drivers and input hashes. All 15 private homes were isolated, the shell commands in events were simulated, and only the native hook and local Git reads ran. The three drivers used normal production deadlines. No signed-in account, solver, network, or prior fixture writes.

[audit.py](audit.py) matches every payload except the private transcript directory and all rendered responses except the random marker. It checks exact target text after removing labels and citations, verifies visible advice against read-only immutable ledgers, and compares ordered receipt entry ID, epoch, moment, form, tokens, action, content hash, surface and lane. The original histories are [verified repairs](../../outcome-16/verified/results.json) and [quiet transfer](../../outcome-16/transfer/quiet/summary.json), both on the prior final binary 4696dda8. The [ten development pairs](../../outcome-16/regression/REPORT.md) use the 7defc5b4 candidate archive except for the one corrected 4696dda8 Novu Codex group. The 7defc5b4 source is a limitation of that comparison. The other two sets use the prior final executable across both hosts.

The raw capture remains fixed. Recheck the saved comparison offline with `python -B readback.py` from this directory. No client invocations are needed. The 15 isolated runs occupy approximately 531 MiB.