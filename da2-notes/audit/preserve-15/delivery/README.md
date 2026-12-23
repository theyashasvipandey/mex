# First-read delivery on Hono and Novu

This private development replay uses the two public source snapshots and task lists already reviewed on December 15. It covers ten reads per project. The two additional Hono and four Novu edit/control payloads remain outside the read denominator. There are no real coding sessions, tool executions on behalf of a model, file edits in the target project, tests of agent outcomes or held-out judgments. The comparison measures exposure to an emitted line during a single simulated read.

## Offline commands

Run from `C:/mex-test-tmp/da2/audit/preserve-15/delivery` with the existing Node 24 and Python installations. Use one replay at a time. Avoid simultaneous indexing, which can disturb process timing.

```powershell
python -B unpack.py
node --disable-warning=ExperimentalWarning replay.mjs hono v35
python -B attribute.py hono v35
node relevance.mjs plan hono v35 pool
node relevance.mjs score hono v35 pool
python -B diagnostic.py v35 pool
```

Use `novu` for the second project. The replay requires its corresponding completed and unlocked `../measure/v35-<repo>-claude-code/results.json`. A live job on the other project is unaffected. Replay creates a new output and refuses to overwrite any existing directory. For an independent retest use a fresh output name as a fourth argument, as in `node replay.mjs hono v34 repeat2`, then `python -B attribute.py hono repeat2`. The delivery and grading integration uses the original tag as output directory. Retest directories are kept separately.

The CLI zip SHA-256 is pinned. The unpack command checks all 810 files on every invocation. Only the original CLI bundle indexes the copied inventory, using locally installed dependencies from the build checkout. A minimal private package manifest supplies its version, and the resolver locates dependencies. The native binary is the archived refined hook pinned by SHA-256. It handles stage checks and the original synthetic Claude Code events. Events are sent directly to that executable as JSON. No Claude client runs. The subprocess environment excludes user config and disables telemetry, background agents and Git protocols except local file reads. Git creates a separate checkout and index under each fresh output using the local public object store. The record database and optional WAL are copied before SQLite opens them. Only the copy's project root and checkout registration move. The copied notes and original records are verified unchanged. The clock and trial leases are untouched. Expiry can make a later replay differ.

Each project archive contains the input manifest, hashes, reindexed project and clean isolated control home, per-event raw output in `raw.jsonl`, decoded `traces.json`, the stage check, index result and `mechanics.json`. The comparison strips the dynamic receipt marker only. The result `<tag>/<repo>.json` has ten `tasks` with `id`, `f`, `prompt`, exact `refs`, rendered lines, and ledger actions. A compatibility locator is included as an emitted ID for continuity and kept separate from full claims. Any extra delivery receipts outside the historical recognizer stop relevance planning pending inspection.

## Baseline verification

```powershell
node relevance.mjs check hono
node relevance.mjs check novu
```

The local v34 replays in `refined` matched all 62 Hono and 74 Novu event texts after stripping receipt markers, plus all permission outcomes. There were 27 and 39 unmodified notes respectively. Retained failed preparation directories `v34/hono` and `baseline/hono` ended before replay because of the empty sessions array check and packaging setup respectively. Only `refined` is the validated v34 rerun.

| Metric on ten reads | Hono | Novu |
|---|---:|---:|
| Tasks receiving at least one line | 5 | 6 |
| Learned lines | 6 | 16 |
| Full claims | 5 | 16 |
| Compatibility pointers | 1 | 0 |
| Lines with visible attribution | 6 | 13 |
| Estimated tokens after startup | 732 | 1,378 |
| Estimated tokens at startup | 1,250 | 1,248 |
| Unrecorded starts | 0 | 1 |

The prior direct grades reproduce when anchored to their archived cards. The refined hook showed 22 lines on 11 tasks. Of those, 9 lines on 7 tasks were judged relevant, and 2 tasks had a relevant line tied to an entry passing both source judges. One of those two was a locator. Regrading the same 22 lines in the separate archived review found 7 relevant lines on 7 tasks, so report vote sensitivity.

## Direct relevance

The offline plan uses the archived rubric and a random opaque ID per unique task, relative file and exact rendered advice after removing the historical attribution prefix, GitHub URL and entry ID. The `pool` mode compares beta, beta with the candidate hook, candidate, original v34, refined v34 and the new run. It batches a maximum of 14 cards per request. The `reuse` mode grades only previously unseen cards in the new run. The `fresh` mode grades every distinct new-run card. Source joins require a matching `../grade/<tag>-<repo>-<mode>/<repo>-scores.json`. Incomplete votes or missing source grades are recorded as pending in separate partial results. Final files are in `<tag>/<repo>-relevance-<mode>/scores.json`.

Only the following optional command makes live requests. Use it once authorized for development grading after the offline plan and before the offline score command. It reuses the private grader's isolated, tools-disabled GPT-6.2 Sol high-effort runner. Run one process per plan. An incomplete transport can be retried. A malformed answer is retained for inspection.

```powershell
node relevance.mjs run hono v35 pool --authorize
```

A relevant line from a passing note still may be a pointer or a lossy one-line rendering. The direct judge sees only rendered guidance. The independent two-judge inventory comparison under `../grade` sees saved advice instead. Count a note ID match separately from actual claim delivery.

## Timing and budget diagnostics

`python -B diagnostic.py v35 pool` reads archived and completed development traces and hook databases in immutable mode. It prints machine-readable per-project and combined figures, including scope, SHA-256s, startup anomalies, rechecks, token estimates, elapsed time and receipts. It also links each passing task/entry pair to its receipt. When both new `available-scores.json` files exist it adds the latest votes. Check the reported task count before comparing, because the current build includes only completed projects.

For the historic v34 task grades, 8 of 10 relevant active task/entry pairs had no delivery receipt, one was a pointer, and one a full claim. Neither v34 budget hold affected a jointly relevant pair. For the hybrid, 3 of 22 jointly relevant pairs were held by the moment budget, across Hono middleware and Novu tenancy. Middleware also got a different relevant claim. An absent receipt does not identify the responsible selection filter.

The ordinary trial reminder target is 200 estimated tokens per moment. Other event text, startup, receipts and independent delivery lanes can make the total higher. Estimates are not model billing. The refined v34 replay averaged 105.5 post-start tokens and 230.4 including startup. Identical visible content still showed timing variation. The original refined replay had a five-event median of 1,152 ms and a maximum of 3,723 ms. The independent repeat measured 692 ms and 4,133 ms. One unrecorded start moved from Novu subscriber to template. A start marked unrecorded still sent text. Timing records include serial subprocess overhead and exclude host scheduling, agent execution, time between events and normal interactive work. No sustained latency or behavior claim follows.

## Variant replay and attribution

`python -B selection.py v35 pool` links each already graded emitted line to the saved entry, scope, rendering and route, grouped by joint source quality and direct relevance. It distinguishes a file listed explicitly from a scope containing globs. Those labels describe the stored evidence and cannot identify why the selector chose a line. A null project means the paired grades are still pending.

For an authorized offline comparison, pin the SHA-256 of the private hook variant and use a fresh variant name for each binary. The immutable control script and its attribution script are checked by hash before deriving private variant copies. Only the fixed path `../scoped/mex-hook.exe` is eligible. The normal binaries, evidence and completed outputs stay unchanged.

```powershell
$sha = 'fe4e3ba07f936de493b4ada2dde9b589b4aa3d8c0245fd68a26e8c98337ef07b'
python -B scope.py hono v34 $sha
python -B scope.py hono v35 $sha
python -B scope.py novu v34 $sha
python -B scope.py novu v35 $sha
node compare.mjs hono v35 scope
```

Each run records the full mechanical comparison in `scope-<tag>/<repo>-comparison.json`, including all event changes after receipt-marker removal, startup-status changes, edit controls, permission decisions, ledger deltas and newly exposed line refs. Run `compare.mjs` again once the corresponding pooled grade exists. It reuses grades only for the same task, relative file and normalized rendered wording, joining source quality separately by ID. The `<repo>-votes.json` file reports missing judgments, losses of previously verified task/entry pairs and losses after removing locator credit. New wording remains ungraded. A broad rule failing to appear on one of these twenty files does not establish how it behaves on a later read or edit.

The first pinned binary was `fe4e3ba07f936de493b4ada2dde9b589b4aa3d8c0245fd68a26e8c98337ef07b`. Both v34 inventories reproduced all 136 normalized event texts. On v35 it removed five unrelated lines from Hono and seventeen from Novu, retained all five previously relevant lines and exposed one additional line about contexts on the trigger task. A separate blind vote classified that line as unrelated. The net count fell from 33 unrelated lines among 38 to 12 among 17. The 20 reads used 1,765 instead of 2,992 estimated post-start tokens. Four Novu edit-control scenarios changed on the preceding post-read batch. Permission outcomes stayed the same. These results describe this development data only.

`node scope-review.mjs plan scope` freezes an incremental review containing only unseen normalized task, file and advice combinations after checking every direct receipt from both pooled plans. `node scope-review.mjs score scope` joins matching source and direct grades and records partial or final results in `scope-review`. The exceptional live command `node scope-review.mjs run scope --authorize` uses the same high-effort judge only when new lines need review. Do not infer agreement between the two inventory judges from this single rendered-line vote.

The second binary, stored separately at `../scoped/v2/mex-hook.exe`, uses `python -B scope2.py <repo> <tag> $sha` and independent `scope2-<tag>` outputs. Once all four runs are complete, `python -B equivalent.py` compares event texts, plan and note identities, all read receipts, exact guidance, held items and permission outcomes. It separately reports startup anomalies and ignores elapsed durations and receipt markers. It references prior votes only on exact matching exposures, and only after final paired grades are available.

The second binary is pinned to `a283ca14909618dc596ab3326149e55b66e6def7af9ec7e72a8798d70e5f87ba`. The observed comparison in `scope2-equivalence.json` matched every normalized event and every first-read exposure across 272 events. Scope2 recorded one unrecorded Hono middleware startup in v35. The same brief still appeared. Only the original scope variant needs the supplemental vote for the new trigger line. The assessment does not cover unseen file policies or a full work session.

## Completed judgment cross-check

`python -B finalize.py` verifies the existing hashes, task votes, line exposure, admission records, pooled source grades and variant equivalence. It emits `delivery-diagnostics.json` containing `poolVotes`, `directAndInventory`, task/entry details, timings and budgets for each arm. An identical repeat validates the existing file. The archived task grades and the new pooled comparison remain separate. All figures below use the new pooled votes.

| Build | Tasks with eligible stored advice | Tasks seeing corresponding ID | Directly relevant with both source grades | Same claim under both methods, excluding locators |
|---|---:|---:|---:|---:|
| Beta | 8 | 3 | 3 | 3 |
| Beta inventory with candidate hook | 8 | 6 | 6 | 6 |
| Candidate | 6 | 0 | 1 | 0 |
| Refined v34 | 6 | 2 | 3 | 1 |
| v35 | 11 | 5 | 4 | 3 |
| v35 plus either scoped variant | 11 | 5 | 4 | 3 |

The denominator for every row is the same 20 read tasks. An ID can point to a locator, and the rendered wording can be graded differently than the stored instruction. A stricter descriptive check finds agreement on request caching, router fallback and tenancy for the new variant. An additional verified Hono cookie message points to migration documentation. The inventory judges accepted the Hono middleware annotation advice for the CSRF task, but the direct judge rejected it.

Under the final scoped variant, 18 jointly eligible task/entry pairs produced 4 full claims, 1 locator and 13 with no candidate receipt. Seven absent pairs involve the two contribution guide reads. Those inputs already include key submission policies. Two Hono notes explicitly target hand-in. The presence of advice in inventory does not imply a first-read insertion was necessary. On the trigger task, an instruction on keeping authentication details in the controller moved from a budget hold to no candidate receipt, while the previously held context reminder appeared and was judged unrelated. These are observed development cases, with no evidence of a change to real agent behavior.

