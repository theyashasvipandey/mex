# Learn Deeper overnight release review

16 December 2026. Private development evidence for OSS-98.

**Keep the candidate for integration review. Hold the release.** The strongest evidence is that a relevant review resurfaced during a real maintenance task and the resulting patch passed the checks. The main gap is still which advice becomes active in the first place. There are also unresolved Windows release checks.

The [method](METHOD.md) identifies the datasets, models, exposure rules and limits. [Machine-readable results](outcomes.json) preserve every comparison, including first submissions, repeat runs, misses and work per client. [Learning and lock counts](observed.json) come directly from the pinned receipts.

## Coding, with more independent tasks

The old 14-outcome exercise had seven edits. The new protocol has **13 distinct edits on 13 revisions of three public projects**, each tried with two clients. The repeat on the first six is separate. Each client gets a fixed source region, up to four lookups, a first edit and at most one correction. A complete pass needs every check. This is bounded patch evaluation, with no execution of submissions or upstream project suites.

| Evidence delivered | First edit /26 | Final edit /26 | Final checks /190 | Passed on both clients /13 | Claude /13 | Codex /13 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Plain | 18 | 18 | 154 | 8 | 8 | 10 |
| Beta 2 | 20 | 20 | 162 | 8 | 10 | 10 |
| MEX before the last read filter | 19 | 21 | 164 | 9 | 10 | 11 |
| MEX revised | **21** | **23** | **178** | **10** | 10 | 13 |
| Assisted Trail Code interpreter | 19 | 19 | 164 | 6 | 10 | 9 |

The first captured comparison was [21/26](matched.json). We had seen delivery results before changing the selector. The revised line is a development result. Earlier answers were reused only for the same host, source, instructions and advisory bytes in the same cohort. Eight of 38 edit and repeat inputs changed on RC5. RC6 preserved all 388 pre-packing decisions. One actual RC6 Codex read lost a line to a timeout on h12. We matched it to the existing plain submission. The final outcome did not change.

* Against Beta 2 on final edits, the score improved on three Codex cases and held on 23. The three are SQLFluff END CONVERSATION (h03), Click parameter warnings (h07) and Kafka attributes (h13). On **first** submissions MEX also lost one Claude SQL case (h09). Both clients contributed to the gains over plain. The final gap over Beta 2 is concentrated in Codex.
* Against the assisted reference the final count was five better, one worse, 20 equal. The reference received hand-selected historical evidence. Selecting tasks with historical MEX notes can favor MEX. This comparison does not measure retrieval parity with installed Trail Code.
* On the separately repeated six tasks the final results were plain 10/12, Beta 2 and MEX 11/12 each, reference 12/12. A claim of general superiority is unsupported.
* On the revised 26 inputs, the clients used 71 source lookups and two second submissions, compared with 68 lookups and four second submissions under Beta 2. Median per-session time was about 25 seconds on each MEX client, versus 23.6 and 22.7 seconds under Beta 2. Solvers ran at different times and shared some identical prompts. These timings cannot establish a product cost or speed win.

### Why the strict scores need a second reading

Three independent static audits cover [h01–06](independent-audit/first.md), [h07–10](independent-audit/early.md) and [h11–13](independent-audit/late.md). The first interpreter could not represent some valid Python. A [separate sensitivity check](independent-audit/sensitivity.json) adds support for a module's name, annotation-only locals and the declared Kafka module including redundant local imports. It never executes the patches. All 28 pre-existing controls and all previously supported scores stayed identical.

| Final edits | Plain | Beta 2 | MEX before revision | MEX revised | Assisted reference |
| --- | ---: | ---: | ---: | ---: | ---: |
| Frozen grader | 18 | 20 | 21 | 23 | 19 |
| Extended static interpreter | 20 | 22 | 23 | 24 | 20 |

The extra coverage removes the Codex h13 advantage over Beta 2. The SQL delimiter contract on h03 still matters. Some failed solutions consume an optional delimiter where our check wants the parent to retain it. A real batch failure is unproven. On h11 and h13 some workable interpretations differ from the exact frozen policy. On h04 MEX's Claude patch loses existing test dependencies. On h08 its Python alias patch was a grader miss. On h13 its Claude patch keeps legacy fields but adds aliases beyond the expected attribute set. Keep these disagreements visible. The strongest concrete example for a demonstration is h07, where the earlier review warned against translating a developer diagnostic. The control cases show why an unrelated Click task should stay quiet.

## What actually reached the agent

| Hook on the shared inventory | Target on relevant /26 | Same target on unrelated /26 | Target on relevant only /26 |
| --- | ---: | ---: | ---: |
| Beta 2 | 4 | 4 | 0 |
| Before the revised filter | 14 | 11 | 4 |
| Revised | 16 | 8 | 8 |

The revised filter gained useful deliveries but showed four more misplaced targets than Beta 2. The old hook delivered none of the named targets on Codex. Each client saw the intended target on eight of 13 tasks under the revised filter. Four of those eight still showed the same target on an unrelated prompt. This counts the named target only. A different line can still be noise. Every visible learned ID in the new 52 sessions had a matching receipt. Two deadline events were logged, on h12 and h13.

The older [450-event compatibility suite](legacy-check/rc5/README.md) compared 25 pairs per host with the previously pinned outcome build. Per host, full target hits rose from 17 to 18, negative exposures fell from six to five, clean pairs rose from 11 to 13, and clean pairs with no other learned line on the negative rose from 10 to 12. This is RC5 binary evidence. The final Windows scope fix left the archived candidate lists unchanged and was also exercised in Linux and Windows tests.

The no-writer median for six Codex read hooks fell from 916 ms to 209 ms in a local paired workload. Claude's median was 210 ms in both runs. Bounded shell parsing avoids unnecessary checkout work for recognized reads. Six reads per client are too few for a latency guarantee. On RC6, 30 of 36 target reads succeeded immediately. All six deliberately long Claude locks recovered on the next read. RC5 recovered 34 of 36. One repeat exceeded a preliminary commit deadline and one never reached the selected-note load. The intermittent risk remains. No phantom or duplicate target receipts appeared in these four lock comparisons.

## Learning from repository history

These are two GitHub development repositories, with **2,095** screened source candidates, obtained from frozen public evidence. They are separate from the three edit projects. Two blind model reviewers must both accept an active note as supported and actionable.

| Learning version | Hono | Novu | Total active accepted |
| --- | ---: | ---: | ---: |
| Beta 2 | 18/34 (52.9%) | 23/56 (41.1%) | 41/90 |
| Earlier v35 | 38/46 (82.6%) | 118/141 (83.7%) | 156/187 |
| v39 | 27/38 (71.1%) | 87/114 (76.3%) | 114/152 |
| Current v40 | 29/39 (74.4%) | 104/135 (77.0%) | 133/174 |

The current capture has 92 more accepted active notes than Beta 2 and 23 fewer than v35. These are separate model draws. The [stage audit](grading/audit.md) found different replies even on identical inputs. Earlier versions can also keep a historically supported instruction that has since been reversed. Preserving all those instructions would preserve stale advice. Both current jobs completed with gaps, including bounded history, pagination and unavailable review metadata.

V40 saved 40 Hono and 138 Novu notes, of which one and three stayed proposed. Of the 41 active notes without joint support, the two reviewers split on 19 and both rejected 22. On Novu, 12 of the 16 joint rejections came from a single PR description. Holding every such note would also lose **67** jointly supported ones. This explains why a broad source ban and a longer quote alone are poor next steps.

| Job | Estimate | Metered tokens including cache | Reserved separately | Ceiling |
| --- | ---: | ---: | ---: | ---: |
| Hono | 601,641 | 553,919 | 0 | 871,150 |
| Novu | 945,141 | 1,036,853 | 42,935 | 1,506,355 |

Novu resumed from its saved checkpoint after a subscription limit. Its budget ledger used 1,079,788 including the estimated reservation. Metered usage exceeded the estimate by 9.7%. Hono was 7.9% below its estimate. Neither hit the token ceiling. These are usage figures. No dollar cost is inferred.

## Engineering checks

* **Passed on the candidate.** Workspace typecheck and Node build, 38 native Go packages with tests, Go vet, and a combined [85-file verification](integration6.log) of 1,131 passing tests. This last run includes all 73 Learn Deeper files and the 12 affected integration files together. The native behavior run excludes the two timing tests that the separate release gate measured. The gate runner's own tests have 58 passes and one platform skip.
* **Whole repository.** The original Windows run covered 662 files in four disjoint groups. It recorded 9,042 passing tests, 14 failing, 85 skipped and one fixture suite that could not start. All 12 affected files later passed together. The initial invocation incorrectly forced a global hook override and omitted the expected platform package. A missing-installation test and fallback-ranker scenarios therefore saw an installed hook. The standard environment and a built Windows host package resolved those conditions. A concurrent Git ref test and a temp-directory cleanup failed once and then passed with their original assertions. The one-pass full repository result stays recorded as failed.
* **Test corrections.** Updated the two help snapshots and checked all nine project switches. Isolated agent discovery to the fixture. Verified learned guidance stays out of startup, appears on the first relevant read on both hosts and is withheld when stale. A [paired counter diagnosis](counter-diag/results.json) on the previous and packaged binaries found deferred observations in the pending file during a cold start. The reporting test now generates exactly one real call, accounts for both documented stores and still verifies a single privacy-checked daily report at the loopback endpoint. No production reporting changes.
* **Passed in the standard Windows gate run.** [283 knowledge checks, 15 saved-session checks, 266 upgrade checks and two compiler call graph checks](gates6.json). An earlier [explicit-hook run](gates.json) produced a native manifest and Claude rule file beyond the pinned count in two upgrade fixtures. A [separate check](upgrade-review/README.md) traced both committed pairs to four eligible team entries and no personal ones. An installed evaluator can therefore expose an unreviewed output difference. Keep the manifests pinned pending review, including the CRLF ownership risk.
* **Timing failed.** On Windows the no-op 95th percentiles were 31.48 ms and 32.80 ms. They exceeded the corresponding bare processes by 9.98 and 12.16 ms, over the allowed 8 ms, and exceeded 17 ms absolute. WSL on this machine passed all six Linux samples at 6.20–7.30 ms and the new scope cases. Local WSL is diagnostic evidence only.
* **Overlay replay failed the release deadline.** The unchanged workflow timed out at 45 minutes. A [separate functional check](overlay6.log) ran both arms on the same 47 Hono edits in 5,568 seconds. The [raw comparison](overlay6-summary.jsonl) has 94 passing comparisons, 1,128 point reads, 564 searches and zero differences. It ran alongside other work on this machine. Diagnose the deadline on a dedicated runner. The longer observation does not override the gate.

## What to do next

1. **Keep the new reversal and first-read safeguards.** Preserve the case tests, receipt checks, and supersession checks when integrating. Investigate the two-stage late commit and failed read in the RC5 lock traces. Instrument rejection and commit-confirmation phases with non-content counters before changing a deadline. Blind retries can double-count durable observations.
2. **Concentrate the next learning change on claim scope.** Require a writer to distinguish an observed change from a standing instruction. Identify the decision maker, exact condition, replacement, and exception. Check these against the cited passage and the currently relevant file. Measure both accepted count and acceptance rate on previously unseen data. Version any behavior change for resumable jobs. Preserve cases with a directly supported one-off decision. Keep the longer-context prototype and the overbroad creation trigger out.
3. **Make the next comparison independent.** Keep these cases as regressions. Use new source discussions and upstream tests in isolated, approved fixtures, and include tasks with no useful memory. Distinguish an installed-product comparison from a selected-evidence comparison. This run did not use the reserved release holdout.
4. **Meet the actual release conditions.** W3 requires a frozen candidate on at least five repositories spanning GitHub and GitLab, at least 90% per repository with independent labels, cost against the estimate, and measurement against later reviews. The two development repositories already show a gap. Reserve the formal run for a candidate that merits it. The release process also requires a clean commit and green platform checks, including macOS. No ticket, branch, shared service or package has been published or advanced by this report.

## Demonstrations worth preparing

* **A reviewer fixed this once. Can the next edit remember it?** Show the Click parameter warning and the older review. Compare the same request, file and patch region with and without the advice. Then change the request to an unrelated task in the same file. Include both the useful delivery and the silent control.
* **What happens when maintainers change their minds?** Use the Hono handler-type example. Show the review, the merge, the exact later reversal and what happens on the next successful refresh. Explain when the evidence is insufficient for suppression.
* **Why the first benchmark was too small.** Show the 13 distinct edits, repeated tasks kept separate, and the narrow interpreter's false negatives. Publish the scoring definitions alongside any numbers after permission and independent confirmation. Avoid a general win claim, a 90% product-accuracy claim, or a universal speed multiplier.

## Reproduction and files

Run `python -B verify.py verify` in this evidence directory with the same checkout. It checks the final source and archive, hashes of the evidence, task counts, paired lock receipts and review totals without new agent calls. [Source inventory](reviewed-source.json) and [local source archive](reviewed-source.zip) are authoritative. The archive includes all 74 changed paths over the named base. The 34-path overnight delta includes the four test and snapshot adjustments made after freezing production. Earlier archives are intermediate. Only compare or extract into a clean copy of the base.

For a read-only audit, inspect [per-case outcomes](outcomes.json), [matched comparison](matched.json), [grading sensitivity](independent-audit/sensitivity.json), [learning results](observed.json), and the original [release verdict](gates6.json). The raw evidence stays private. Neither a working-tree edit nor this local archive shares it with other users.
