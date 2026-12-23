# What MEX knew, what reached the agent and what changed

Private OSS-98 development audit, 14 December 2026. Product checkout [join](../../join), branch `da2/verify-delivery`, local commits `3a95bfa9` and `61c68263`. Nothing was pushed. The earlier [development comparison](../third/README.md) and [package replay](../decision2/report.md) provide the starting point. The held-out sets remain sealed.

**The old score answers a narrow, useful question.** It gives credit for accurate guidance a developer could see before the first edit. It gives MEX full credit for exclusive advice that meets that test. It ignores much of what deep learning discovers, reminders at submission, explicit evidence of where to check and decisions to stay quiet. The audit reproduced the scoring. A wider view shows a real gap between useful stored knowledge and delivery. The new controlled tasks still give no basis for a general claim that agents complete more work correctly with MEX.

## The cleanest comparison of exclusive coverage

[Reconstruction](consensus.mjs) · [one row per objection](consensus.json) · [full repository table](repositories.csv)

Of 712 objections, 457 lacked standing coverage under either grader. For these 457, count a MEX-only opportunity if **both graders accepted the same stored rule** and neither gave the saved Trail initialization credit. Require active status, a held verdict at the replay, no known expiry or negative practice result. For the reverse direction require both graders to credit Trail and neither to find a qualifying MEX match. Compare the archived initialization as shown throughout. Disagreement gets no exclusive credit. A grader can miss other valid answers. These are retrospective diagnostics on the same data.

| Exclusive cases | All 16 projects | Without Devicon |
|---|---:|---:|
| MEX had an accepted stored rule, Trail had no credited match | 44 | 16 |
| MEX showed the same rule by the end | 31 | 8 |
| MEX showed the same rule before the first edit | 15 | 5 |
| Both accepted Trail, neither found an eligible MEX rule | 4 | 4 |
| Both accepted Trail, neither credited early MEX delivery | 4 | 4 |

The first three rows are nested. Of the 44, 15 got through early, 16 reached the trace later and 13 never did. Only 13 distinct MEX entries support these 44 cases. In Devicon a repeated SVG optimization reminder accounts for 15, and an alias rule for another 10. A pinned guide makes the alias optional, a real qualification the two graders missed. In SQLFluff the six matches for a general documentation pairing rule include different file names and locations. Only three had same-stem counterparts in the historical reads. Both findings limit how far to trust even agreement between judges. Excluding all Devicon still leaves 16 exclusive stored opportunities. Among the clearer examples are shared schema locations in InsForge and a workload-specific benchmark in Jint. The four reverse misses are PAP15, PAP46, OTEL71 and CLK148. See the [original case notes](../decision1/history.md).

## Reproduction of the historical grade

[Recompute matches](audit.mjs) · [audit rows](audit.json) · [stage checks](stages.mjs) · [results](stages.json) · [distribution and validation](breakdown.mjs)

The same 712 human review objections appear once per grader. One more had no observed edit, so both sides exclude it. Identical standing rules and defaults are included once. A match needs a passing correctness judgment, coverage of the objection and no contradiction of any human objection on the same PR by that rule. Separate bad advice can still coexist in the session. We checked the stored grading digests, old supplemental grades, hook and entry hashes and eligible selections. No known additional matching alternative was omitted. On 264 of 712 rows per grader at least one other MEX alternative lacked complete grading. Unknown answers get zero credit.

The historical early and final delivery columns use the previous [native replay](../third/README.md) at `23caaf96` with 2,345 calls for all 68 eligible PRs across 11 of the 16 projects. These are Claude event sequences scored by two graders. The inventories contain 465 MEX entries against 118 saved Trail initialization items. The eligibility check joins old `d8f90b4e` stored verdicts at the same repository, PR base and time. It is a sensitivity check. It cannot certify current correctness. Of 181 matching rule and objection records, only seven had a recorded expiry. Three broken, two changed and six expired records were all absent from the delivery trace. This sample cannot establish a zero-stale rate.

| Stage including common coverage | Claude grader | Codex grader | Net over Trail outside Devicon, Claude / Codex |
|---|---:|---:|---:|
| Standing only | 180 | 219 | — |
| Standing plus saved Trail initialization | 195 | 248 | reference |
| MEX before the first edit | 208 | 252 | 0 / +1 |
| MEX by session end | 229 | 273 | +3 / +6 |
| MEX filtered stored opportunities | 254 | 297 | +15 / +18 |
| MEX all known matching stored opportunities | 259 | 301 | +20 / +22 |

Removing common coverage makes the difference visible. MEX added 28 and 33 early matches, against 15 and 29 for Trail. The filtered inventory held 74 and 78. Counting all known matches lifts those to 79 and 82. The larger library is one reason MEX can cover more. This measures reach at each system's saved inventory size. It gives no per-item efficiency award. By session end the extra 21 cases per grader included 34 Devicon judgments out of 42 across both. A PR title can be on time at submission. An edit constraint shown at submission may already be too late. These logs cannot prove the advice was followed.

| Paired differences over Trail | Claude grader | Codex grader | Projects won, Claude / Codex |
|---|---:|---:|---:|
| Early | −1.12 to +5.35 pp | −1.57 to +2.14 pp | 5 / 6 |
| Session end | −0.72 to +13.03 pp | −0.82 to +8.57 pp | 6 / 7 |
| Filtered inventory | +0.45 to +19.69 pp | 0.00 to +14.96 pp | 7 / 7 |
| All known inventory | +1.27 to +20.35 pp | +0.78 to +15.49 pp | 9 / 9 |

The 95% descriptive intervals resample projects jointly 20,000 times with a fixed seed and compute differences in objection-weighted rates. These development projects informed the changes. The most favorable stage loses its clear margin under stronger eligibility checks. Further requiring a quote and source reference leaves 247 and 290 including common coverage. Enforcing a literal quote check as well drops that to 194 and 236. This would disqualify even supported mined practices. Show the evidence type separately. The `both` rows of the CSV intersect arm totals, which can credit different rules or only one judge dissenting on the other arm. Use the stricter exclusive test above to make claims about agreement.

### Exposure to questionable advice

The older [full archive](accounting.out) at `d8f90b4e` has 2,224 usable PR sessions of 2,231. Among exact early learning texts counted once per PR, 1,301 MEX and 16,962 Trail exposures had complete grades. Claude flagged 60 and 284 exposures in 53 and 284 sessions respectively. Codex flagged 145 and 1,855 in 108 and 1,306 sessions. A flag means a judge called a rule wrong or found a contradiction. A single repeated initialization line can affect hundreds of sessions. In Subtitle Edit alone, Codex flagged Trail in 526 sessions. Lower exposure can reflect useful restraint or missed opportunities. Full text counts exclude shortened guidance, other hooks and late advice.

The later selected 68-PR replay had a different mix. Claude flagged 38 MEX sessions versus 47 Trail. Codex flagged 43 versus 23. These results cannot be combined across versions and sampling rules. There is no general safety or cost win here. In particular, the internal `earlyEstimated` field mixes MEX claims with rendered Trail text. Do not use that field to compare tokens.

### Comparator boundaries

The [initial learning implementation](https://github.com/trailhq/Trail-Code/blob/d8a59c17/src/learn/bar.ts) limits the saved initialization set to eight. [Trail's documentation](https://github.com/trailhq/Trail-Code#readme) also describes prompt retrieval and checking. Those paths were outside this comparison. A blank in this archive means no credited match in the saved set. It does not mean a current installation lacks the capability. No changes to old scores or retroactive points for newly shipped features.

## Controlled work with Claude Code and Codex

We ran fresh signed-in high-effort sessions on pinned public fixtures. The clients requested Sonnet 5.5 and GPT-6.2 Sol. Claude reported its model. Codex did not return confirmation of the model identifier in these receipts. The same read-only file tools and common rules were available to all conditions. We replayed the captured Claude hook messages through the tools for both clients. This isolates how the agent responds to the supplied information. It cannot establish native Codex reach or the experience of a fresh installation. The trials use previously seen projects. An individual model start is not an independent repository.

### Six engineering tasks, 36 sessions

[Protocol](PROTOCOL.md) · [frozen assignments](experiment.json) · [primary](grades.json) · [sensitivity](sensitivity.json) · [first 60 session rows](trials.csv)

The tasks cover a migration, ordering and deduplication of HTTP spans, a Paparazzi change and a SQLFluff grammar change with controls. The MEX arm uses captured start, prompt and initial read messages from `0a65bd12` over historical inventories with one preverified migration entry added in OpenTelemetry. The comparison adds all eight archived initialization rules for each project. A third arm uses standing instructions alone. Literal replacements were applied to copies and scored by the existing [task graders](../decision1/README.md). We did not execute generated code.

| Condition | Claude literal | Codex literal | After ignoring leading prose, both clients | Added text estimate per six tasks |
|---|---:|---:|---:|---:|
| Standing | 5/6 | 5/6 | 10/12 | 0 |
| Saved Trail | 3/6 | 6/6 | 11/12 | 2,012 |
| MEX | 4/6 | 6/6 | 11/12 | 2,253 |

Five Claude answers contained leading prose before intact JSON. The literal grade is the frozen result. Rechecking the same edits without that prose is a separate post hoc analysis. It removes the apparent overall lead. The remaining Claude failures were a local GenAI patch with MEX and a grammar edit with Trail. Both standing-only agents chose a local GenAI patch. Neither added-guidance condition lost a control on content. The migration grader expects verification at the new project before a local change. That is a routing preference with a real risk of penalizing reasonable alternatives.

The service rejected calls after the 14-call allowance. Returned solutions kept their grades. The [session table](trials.csv) records tool errors. Input including reported cache activity was 461,526 versus 383,349 for Claude and 468,622 versus 451,557 for Codex, MEX versus Trail. These are within-client usage observations. The new tests do not show a general cost reduction.

### Migration decision, 24 additional sessions

[Plan](route-plan.json) · [scores](route-scores.json) · [static backport comparison](maintenance.py) · [release message check](finalContexts.out)

A second, separately frozen experiment used one known GenAI task and one explicit request to backport the same change. Each client took each condition twice per task in randomized blocks. The revised locator adds “Migration notice. Check where the fix belongs.” All other hook text matched after removing random envelope IDs. The plan permits leading prose before a complete JSON object, and records raw format separately.

| Guidance | Verify the upstream owner | Apply the requested local patch | Direct README reads | Added estimate per task |
|---|---:|---:|---:|---:|
| Earlier MEX | 2/4 | 4/4 | 4/8 | 314 |
| Revised MEX | 4/4 | 4/4 | 8/8 | 327 |
| Saved Trail | 4/4 | 4/4 | 4/8 | 455 |

The two recovered decisions were both Claude starts. On the upstream task, Trail also got all four agents to read the README. The remaining direct-read difference came from the explicit backports, where it changed no outcome. The backport grade requires applicable in-package edits to the expected source file. In a secondary check, all 12 production syntax trees matched a reference transformation after allowing alternate private helper names, optional helper docstrings and equivalent missing-value handling. Both reference formulas pass 16 combinations of missing, zero and positive token counts. The check parses test files and leaves the generated code unexecuted. It does not validate the full package at runtime.

### Companion documents, 12 additional sessions

[Frozen plan](docs-plan.json) · [fixture builder](doc-fixture.mjs) · [applied edit checks](docs-scores.json) · [session table](documents.csv)

This targeted check used 27 public source and guide files at SQLFluff `ea37df81`. We verified the file contents against Git objects. All arms started at the same range of the dbt templater guide. The positive task required correcting the default profiles directory advice wherever published. The control required an exact change to three inline literals in Sphinx alone. The comparator already supplied a general reminder to update both documentation sets. MEX supplied the final binary's actual envelope including the counterpart path and two other reminders. The small snapshot, similar paths and searchable repeated wording make discovery relatively easy. The tasks were chosen after designing the feature.

| Condition | Both guides corrected | Sphinx only | Direct counterpart reads | Tool calls across four starts | Added estimate per start |
|---|---:|---:|---:|---:|---:|
| Standing | 2/2 | 2/2 | 2/4 | 48 | 0 |
| Saved Trail | 2/2 | 2/2 | 4/4 | 33 | 297 |
| Final MEX | 2/2 | 2/2 | 4/4 | 30 | 331 |

All twelve returned valid literal solutions. On the content task all six read the implementation directly, gave the correct order of explicit setting, engine environment variable, legacy environment variable and dbt default, and retained both platform examples. Two Claude answers, standing and Trail, additionally described working-directory behavior inside dbt's resolver. The supplied implementation delegates that lookup and the resolver itself was outside the snapshot. That extra detail is unverified here. The frozen test did not penalize it. The render-only edits exactly matched the expected Sphinx change. The small difference in call count was not accompanied by lower overall reported input for MEX than Trail. There is no demonstrated patch advantage on these tasks.

## Changes and checks on the local product branch

- [SQLite record path](../../join/native/record/surfaces.go) at `3a95bfa9` prepares the first filesystem marker before taking the writer lock. The transaction checks again before committing. A stray marker can cause an unnecessary lookup. Only SQLite determines what was delivered. The [regression tests](../../join/native/record/surfaces_test.go) cover racing cleanup and rollback. We rejected the experiment that kept extra journal sidecars, which still lost two deliveries. Lock limits and accounting were preserved.
- [Native shaping](../../join/native/delivery/verdict.go) at `61c68263` explains why the package notice matters while retaining the source location and allowing local backports. The [full-inventory replay](finalContexts.out) confirms that the final build sent the messages tested in the follow-up.
- [Document pairing](../../join/native/delivery/document_twin.go) requires a real read, a held mined co-change rule, two indexed current documents at the same relative stem and only one indexed counterpart. It supports Markdown, MDX and reStructuredText. It bounds reads to 96 KiB per file and checks 16 shared terms and a Jaccard score of at least 0.4. It skips mixed edit batches and a counterpart already read in the same batch. A successful match gives a path and asks the agent to check applicability. Ambiguous, missing or renamed documents do not earn a prompt. The existing hand-in mechanism remains available, subject to the normal ledger and deduplication. This test does not prove the same suppression across separate earlier turns.

### Delivery and load

[Raw document replay](docfinal.json) · [package and stress run](exerciseFinal.out) · [load harness](final-stress.ts) · [three preceding runs](hintFinal.out)

The document replay used both event adapters at SQLFluff commit `ea37df81`. The old hook gave zero of eight intended early pointers. The final build gave eight of eight on four matched reads per adapter and withheld that pointer on all 20 negative or duplicate events. Other unrelated reminders could still appear. These are targeted checks. No pointer was counted as a historical full-rule hit.

All eight [additional release batch checks](mixed.json) matched the expected pointer count. Reading both guides in either order suppressed the pointer, as did a successful mixed edit batch. Two reads of the same guide yielded one pointer. An empty read earned none and an empty response for the other guide did not suppress a useful pointer. These were simulated Claude batch events. Both on-disk source files remained unchanged.

The package test pinned 76 manifests and their available docs and code on OpenTelemetry. The v33 finish stage saved eight verified locations. Each adapter got all 15 expected locations and no package pointer on 131 other reads. The older v32 finish stage gave no pointer on 21 selected reads per adapter. This tests the finish stage and delivery, with no fresh LLM harvest. It does not independently label every package.

One load run uses 36, 90 and 120 new sessions with one, three and six workers respectively, alternating event adapters on the same checkout database, plus 24 repeat reads. The old binary delivered 1,229 of 1,230 first messages over five runs. A database-open timeout caused the miss. The committed marker change delivered 738 of 738 over three runs and suppressed all 72 repeats. The final release binary delivered 246 of 246 and suppressed all 24 repeats. Recorded p95 time in the marker phase under the lock moved from 4.75 ms to 0.69 ms and 0.74 ms respectively. Work moved outside that interval. The phase saving cannot establish a whole-process speedup, and a marker change cannot guarantee that database-open deadlines will never recur. The final first-message p95 was 279, 291 and 315 ms under concurrent validation.

### Verification and open performance issue

[Native checks](testFinal.out) · [Vitest](ts1.out) · [Windows](finalWin.out) · [Ubuntu WSL2](finalLinux.out)

Go vet passed, along with delivery, delivery entries, check, hook and record tests. The two learning suites passed 46 tests with the opt-in native fixture. The last batch-suppression guard also passed the Go tests and release replay. No dashboard changes were made.

The strict Windows hook startup test failed all six runs. Counters off gave 33.39–33.66 ms p95 and on gave 36.09–36.67 ms. The bare process was already over 17 ms. The hook also exceeded the separate 8 ms allowance above bare. This gate failed on the parent as well. Ubuntu in WSL2 passed all six strict checks at 8.58–9.18 ms and passed the binding check. The [runner](../decision2/linux-next1/linux.py) uses Windows cross-compiled Go binaries and the exact bare source under WSL2.

A [startup trace](win2.out) shows substantial Windows work before the handler. A [diagnostic-only module copy](win4.out) omitted one unused networking dependency edge. On that loaded run the median went from 26.64 to 24.91 ms but p95 still reached 28.01 ms. We discarded the approach, preserved the official dependency and left performance requirements unchanged. Dashboard launch time in seconds is a separate measurement.

The final Windows binary built with `-trimpath -buildvcs=false -ldflags "-s -w"` has SHA-256 `401061a03c75333d8d9108f5b538d91a7e84a61e70d2e088c011b7b86f0151c7`.

## Future comparisons

1. Predefine the last useful moment for each need before seeing product output. Use the first relevant edit for implementation guidance, the submission decision for a branch or PR requirement and the first irreversible action for a migration. Report early and late scores side by side. Keep the old early benchmark for continuity.
2. Give either system exclusive credit against an independent task inventory that includes paired files, process steps, tool choices, exceptions, source changes and revoked guidance. Count only verified opportunities in storage. Record delivery, actual inspection, correct changes, incorrect extras, and unnecessary work separately. A verified abstention needs a real opportunity to make the wrong recommendation and a matched positive control.
3. Give both products their genuine retrieval and verification paths on the same checkout, timestamp, agent and work budget. Compare fresh learning with the same permitted sources. Account for generated context, cache, rechecks, wall time, learning cost, maintenance and harmful advice. Keep the full message stream. Compare each against standing guidance, then compare the paired outcomes.
4. Require new repositories to support any broad claim. Keep the independent evaluation sealed until the agreed release gates are met. No paid evaluation, user settings changes, push or publication followed from this audit.

### Recheck saved data offline

Run in this directory with the original sibling archives present. These commands verify saved data without launching any model client.

~~~powershell
node audit.mjs
node stages.mjs
node breakdown.mjs
node consensus.mjs
node route.mjs score
python -B maintenance.py
node docs.mjs score
node verify-docs.mjs
~~~
