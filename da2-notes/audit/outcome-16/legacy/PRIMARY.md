# Earlier selector replays, first production capture

The frozen candidate 7defc5b485d97545d71fcc3d502346740b216f06063ff18c84dd813e19fa73c8 ran 742 serial native hook events across 162 isolated sessions. All 162 showed startup receipts. No control or permission output changed. The full Go and TypeScript suites were running on this machine during the capture. The archived gamma selector uses the mex_behavior_test tag, while this candidate uses production deadlines. These runs cannot isolate load effects or estimate production failure rates.

For each set, figures are target-positive matches, opposite-intent target matches, and pairs with the target shown only when wanted. The earlier set contains 20 historical requests and 16 positive/control pairs. The later set contains 12 more pairs. Exclude the separate 10 mechanics controls from these counts.

| Paired requests | v37 | Isolated gamma | Candidate Claude Code | Candidate Codex |
| --- | --- | --- | --- | --- |
| 16 familiar pairs | 14 / 5 / 9 | 14 / 4 / 10 | 14 / 4 / 10 | 13 / 4 / 9 |
| 12 more pairs | 8 / 5 / 3 | 9 / 2 / 7 | 9 / 2 / 7 | 6 / 2 / 5 |

All 20 history requests retained the same 10 lines per host. Across the 52 earlier requests, archived votes on unchanged cards identify 20 jointly useful, eight jointly unrelated and two disputed lines on Claude Code. Codex retained 19 jointly useful, eight jointly unrelated and two disputed lines. No new labels were assigned.

## Differences relative to gamma

Claude Code had no output differences after masking random receipt IDs. On Codex the four missing instructions were each rated useful by both prior reviewers. Each missing line is linked by exact journal timestamp to a PostToolUse deadline in the isolated Novu home. A separate Claude Code prompt lever deadline left the rendered advice unchanged. All five remain counted. No output was added relative to gamma.

| Set | Novu task | Advice source | Diagnostic |
| --- | --- | --- | --- |
| 12 | 574af073498c8e90 | #11003 | record-open |
| 12 | b3ef8e83f768c666 | #13027 | record-commit |
| 12 | d185a3fd33e4ac86 | #12894 | record-commit |
| 16 | 3c32cdc866598da2 | #11690 | record-commit |
| 16 | 16d9f253071ebd0c | No change on negative | prompt lever |

## Differences relative to v37

Both hosts gained the jointly supported instruction from Novu #12103 on its positive request. Both removed five reminders on negative requests that both reviewers had rejected. These came from Hono #5238 and #4599, and Novu #9573, #13027 and #10638. One was unrelated to the labelled target. The four Codex losses listed above also apply relative to v37. The v37 run included a user-facing skipped-call notice absent here. Full raw changes and prior diagnostics remain in comparison.json.

## Evidence

The serial run.py uses copies of gamma's byte-identical native replay drivers and changes the score scripts' output root guards only. Frozen task manifests and input hashes are checked before replay. compare.mjs verifies both baseline scored-file hashes, mechanics, unchanged trial sets and matching per-event inputs excluding the private transcript directory. Only random receipt IDs are normalized in raw outputs. match_events.py correlates current diagnostics with archived immutable SQLite events. No classifier, solver, service or network calls were made. Keep further diagnostics separate.