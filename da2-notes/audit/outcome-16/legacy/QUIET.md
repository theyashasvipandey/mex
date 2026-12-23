# Isolated follow-up on final.exe

This diagnostic covers only the three Novu repo, host and set combinations that had warnings in the [first capture](PRIMARY.md). It uses production final.exe SHA-256 4696dda85f62151d4f8d05e865080d56a8af6f1a5c5544b5c7881a1e9fd006e5 in a quiet serial slot after the broader suites. Both the build and concurrent workload changed. No result here replaces the initial capture or identifies a sole cause of the earlier misses.

| Group | Sessions | Events | Different outputs vs gamma | Different outputs vs first capture | New diagnostics |
| --- | ---: | ---: | ---: | ---: | ---: |
| 12 pairs subset, Codex | 16 | 64 | 0 | 3 | 0 |
| 52 requests subset, Claude Code | 30 | 154 | 0 | 0 | 0 |
| 52 requests subset, Codex | 26 | 104 | 0 | 1 | 0 |
| Total | 72 | 322 | 0 | 4 | 0 |

All 72 startup receipts were present. Raw outputs agreed with gamma in all 322 events after masking random receipt IDs. Advice, source references, receipts and event timing in the sequence matched gamma. Only the isolated transcript folder differed in input payloads. Exactly four visible changes occurred relative to the primary candidate. The Novu Codex positives from PRs #11003, #13027, #12894 and #11690 each regained one complete previously accepted reminder. No other changes in controls or advice. Differences from v37 for these groups are retained in [quiet.json](quiet.json).

The first capture covers 742 events and uses a different production build. Five of its errors are linked to exact journal timestamps in [warnings.json](warnings.json). Its [comparison.json](comparison.json) SHA-256 remains c80c47c5e7f256348b15658fec06a8435a70e4abb59f3f7d75e21834df5acf3b. This diagnostic provides no rate estimate, load clearance or complete 742-event final replay.

The same archived replay scripts and scorers were used with a distinct output tag and executable. diagnostic.py selects the groups directly from warnings.json. The other five groups were left untouched. The group-score.json files beside each trace contain the offline scored data. No model or network requests were made.