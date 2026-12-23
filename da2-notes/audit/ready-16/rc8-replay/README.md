# Private preview of the bounded explanation selector

The checkout was unchanged throughout the build. The two executable replays used fresh private homes. Neither did any solver work, setup, remote Git operation, grading, or model call. This measures retrospective behavior on known public development tasks. It cannot certify latency or release readiness.

## Custody and method

- The private executable [preview8.exe](../preview8.exe) is SHA-256 `65564bdccb704501731258fb531b2c7b6ac5bba2f257030fac11514a63063cd2`. [Build pins](build-pins.json) bind the exact tested overlay in [inspect8](../inspect8/README.md) and the source manifest. The 605 Go and module pins were checked before and after the build. [source.json](source.json) contains the proposed source hashes and embedded SQL. The Windows/amd64 build used Go 1.27, CGO off, local dependencies only, two workers, -buildvcs=false, -trimpath, -mod=readonly and the private overlay. No checkout files were written.
- [plan.json](plan.json) binds 140 inputs and two unchanged RC7 exposure drivers. The serial first run repeated h01 to h13, both host formats, negative then positive, using 13 copied homes. The later [diagnostic plan](diagnostic-plan.json) used three additional homes for h10, h12 and h13 after the first audit recorded deadlines. The diagnostic adapter differs only in tag and exact ID selection. The driver checks parent Git commit, file bytes and read window, complete eligible note inventory, staged home copy hashes, and archived observation ages. Only copied records receive timestamp adjustments.
- [events.json](events.json) hashes all 234 payloads after ignoring only the private transcript directory. It compares full replies after replacing the random 24-hex MEX block ID. [changes.json](changes.json) retains changed ordered delivery records with entry ID, epoch, moment, form, tokens, action, content hash, surface and lane. [crosswalk.json](crosswalk.json) joins the exact visible learned lines to the frozen native RC7 cards and [prior panel](../advice-panel/supplemented.json) by task, role, host and note ID. Each retained line must be byte-identical to transfer a grade. The measured unit is a learned line, so a suppressed learned block can leave other content.
- The initial [strict report](report.json) intentionally retains all failed exact forecast checks. The first audit exited nonzero. The [separate readback](readback.json), SHA-256 `6d1a6f032b280502f18e8f17dfabd04826121d447759e9e0863dc7dc92b7c33f`, checks and classifies all changes, including the diagnostic. Neither run replaces the other.

## First attempt

Both hosts showed the same five fewer jointly unrelated negative lines. They were h10 (two), h11, h12 and h13. Grades in the table reflect the original judges’ classifications. Empty here means no learned lines. A clean target pair shows the target ID and its claim on the positive and no target on the negative.

| Per host, 13 task pairs | RC7 | Preview Claude Code | Preview Codex |
| --- | ---: | ---: | ---: |
| Positive target hits | 8 | 8 | 8 |
| Positive direct / adjacent / split / unrelated | 10 / 7 / 7 / 7 | 10 / 7 / 7 / 7 | 10 / 7 / 6 / 7 |
| Negative target hits | 1 | 1 | 1 |
| Negative direct / adjacent / split / unrelated | 0 / 4 / 1 / 12 | 0 / 4 / 1 / 7 | 0 / 4 / 1 / 7 |
| Negative reads with unrelated advice | 8 | 4 | 4 |
| Empty negative reads | 5 | 9 | 9 |
| Clean target pairs | 7 | 7 | 7 |
| Clean target pairs with empty negative | 5 | 7 | 7 |

All 52 sessions had a start receipt, and 387 verdict and input hash pairs matched RC7. All 85 displayed learned lines were recorded, complete, and byte-identical to the preceding RC7 lines. No new line, permission denial, malformed event or input rewrite occurred. Of 234 event responses, 224 matched after normalization. Of 52 ledgers, 43 matched. Receipts fell from 245 to 233. The ten planned deferrals explain ten missing receipts. Two other receipts were absent.

Seven deadlines were recorded across h10, h12 and h13. Four were prompt lever deadlines and three were record commit deadlines. The error files identify host and event, without session identity.

- h10 Claude Code negative lost a mined CI fact along with the two expected learned deferrals. Its case logged a PostToolBatch commit deadline. Codex retained the fact verbatim with unchanged content hash and increased cost from 47 to 55 tokens. The first surviving item carries the eight-token marker overhead in delivery/pack.go.
- Both Codex h12 PostToolUse calls had commit deadlines. The positive lost its only learned line, a split-graded recommendation about a different subject. A deadline notice also appeared in the positive prompt's person channel. Twenty-five of 26 positive advice arrays matched exactly. The h12 Codex positive must not inherit the RC7 solver treatment by identity.
- h13 had two Claude prompt lever deadlines. The visible differences were the two planned negative deferrals. The data cannot prove that every single observed deferral was caused by the selector in isolation.

## Single diagnostic

The three-case diagnostic covered 54 events in 12 sessions, all 12 starts and 112 equal verdict and input hash pairs. Nine deadlines occurred. Compared with RC7, all eight planned negative lines in this subset were absent. The mined CI fact appeared on both h10 negatives with the expected marker charge. Two Codex positives lost lines at the same time as two PostToolUse record-commit deadlines. h10 lost all four lines, including the target that appeared in the first run. h12 again lost one split-graded line. None of these five lines had joint direct grades. The diagnostic achieved three of six positive target hits. Do not combine this subset with the first run. It did not isolate timing from selector behavior.

## Recheck

Run `python -B readback.py` here for the offline verification. It checks the saved first-attempt and diagnostic data against the pinned original evidence, without launching native hooks. `audit.py` intentionally reports its unchanged strict mismatches and exits nonzero. Inputs and outputs are guarded against replacement. Combined scratch and executable usage was approximately 966 MB before removing disposable copied record databases and index caches. All retained traces, verdicts, notes and hooks.db ledgers remain sufficient for offline re-verification. The prior 336 selector reads are covered by inspect8. Full legacy executable tests were outside the remaining disk allowance.

