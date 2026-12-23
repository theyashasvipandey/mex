# Final native replay with the qualifier guard

The private control is `../scope2-v35`. The final native hook was `../../final-hook.exe`, SHA-256 `771b7951d9aecf5535c5b1ead5b2e483a0e9212059329e7f9c98c6f94e8e7c6d`. Its three delivery source files matched the prior scope2 overlay. The executable hashes differed, so this run used the actual final executable. See `../qualified-pins.json`.

The frozen writer and gate comparison in `../../final-replay.json` identified three active notes newly routed to proposals. On a freshly copied control home for each project, `../qualifiers.py` reproduced the status and removed the trial label for those notes before indexing and checking all entries. Each fresh native cache contains the complete control inventory with only those fields changed. The historic learning job records are left intact. This tests the delivery consequence of rerouting against saved public evidence. There was no fresh learning job or agent session.

Compare `paired.json`, the per-project `qualifiers.json`, `traces.json` and native ledgers. Re-running `python -B qualified-compare.py` from the parent delivery directory verifies all artifacts and the prior source and direct grades. The raw replay command refuses to overwrite these runs.

| Measurement | Scoped v35 | With qualifier guard |
|---|---:|---:|
| Active Hono notes out of 48 | 46 | 45 |
| Active Novu notes out of 142 | 141 | 139 |
| Tasks receiving learned lines | 13 | 12 |
| Rendered learned lines | 17 | 16 |
| Unrelated lines | 12 | 12 |
| Tasks with a relevant line | 5 | 4 |
| Tasks with a relevant line from an entry passing both source checks | 4 | 4 |
| Same measure, excluding the migration locator | 3 | 3 |
| Estimated tokens after startup across 20 reads | 1,765 | 1,686 |

Only Hono URL's post-read batch changed across 136 events after removing receipt markers. It lost advice from PR 4297 that was on topic but overstated the source. No replacement appeared. The same two moment-budget holds remained. The two Novu proposals had never appeared. No new permissions or edit/control changes were observed. One startup marker on the previous Hono middleware read had been unrecorded and was recorded this time. All 16 remaining graded lines matched their task and text exactly. Each of the three demoted notes failed the dual source test before rerouting, so eligible inventory coverage stays at 11 of 20 tasks, with five tasks seeing an eligible ID. This is an offline development result.

