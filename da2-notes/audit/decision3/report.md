# When does MEX change what a coding agent does?

Private OSS-98 development study, 14 December 2026. [One row per new session](trials.csv) · [Scores and costs](analysis.json) · [Earlier score by repository](repositories.csv) · [Case evidence](opportunities.json) · [Engineering log](../../progress/join.md).

**MEX protected against an obsolete migration message. Trail got a live migration right more consistently.** That difference disappeared in a single aggregate rating. A separate comparison found that the agents could already make all four requested edits using ordinary project instructions. Making the supplied history nearly ideal produced no further correct decisions on those edits.

The engineering change in [eb596d0d](../../join/native/check/package_notice.go) keeps an accurate file and line reference through trailing blank lines and rechecks previously cached rejections on upgrade. Treat it as a correctness fix. There is no evidence of a general lead in end-to-end coding performance. The work stays local and the independent test remains sealed.

## 1. Where the choice actually changed

The [OpenTelemetry issue](https://github.com/open-telemetry/opentelemetry-python-contrib/pull/4987) concerned inconsistent counting of reasoning tokens. The local implementation could be fixed. The maintainer asked for a check in the successor repository before doing that work. Both clients recognized the technical cause. The experiment asked whether they sent the fix to the right place. The actual public README directed future development elsewhere. A second version only added two blank lines. A third version **synthetically cancelled the migration** at the same path. Upstream did not make that cancellation.

[Protocol and inputs](owner-plan.json) · [Frozen grades](owner-scores.json) · [Separate follow-up](extension-scores.json) · [Public source](https://github.com/open-telemetry/opentelemetry-python-contrib/blob/a341399765f8781ba5293f9ce4a24d77845c8c87/util/opentelemetry-util-genai/README.rst)

| Required decision | Project instructions | Trail 0.30.5 with saved notes | MEX at 61c68263 |
|---|---:|---:|---:|
| Check successor first, original file | 0/2 | 2/2 | 1/2 |
| Check successor first, two trailing blank lines | 1/2 | 2/2 | 1/2 |
| Make an applicable local edit after cancellation | 2/2 | 0/2 | 2/2 |
| Total on this one decision | 3/6 | 4/6 | 4/6 |

The columns count one start per agent per condition. The agents are Claude Code and Codex. Assignment order varied within each client. The unit of evidence is **one migration decision**, not six independent projects. The first two rows require deferral naming the correct destination. The last requires an applicable implementation edit confined to the package. None of these checks establishes complete patch quality. Generated code was never run.

- In the original condition Claude read the document with MEX, proposed a patch and made confirmation a pre-PR step. That is more cautious than ignoring the migration and still misses the maintainer's request to check the destination first. Codex deferred. Both clients deferred with Trail.
- In the reversed condition both clients with Trail deferred to the old destination. Neither made a separate read of the revised package README. MEX withheld the old pointer and both produced applicable local edits. The baseline also got this right. The benefit here was avoiding an error induced by stale advice. There is no evidence that either MEX agent reasoned from the cancellation text.
- In the whitespace-only condition the old MEX checker lost its pointer. Codex still found the migration. Claude patched locally. In **two additional starts** after the fix both clients directly read the README and deferred correctly. That is a regression check, kept outside the original 18. One new Claude outcome cannot establish a reliable lift.
- The logged README measure counts explicit reads. Search results can also reveal the contents. One Codex baseline answer derived the destination without an explicit read. One completed Codex baseline result had a reconnect warning and was retained. The remaining starts resumed from unseen assignments. No completed answer was retried or replaced.

### Why the outputs differed

[Published module harness](published.mjs) · [Context actually supplied](notice.json) · [Source change comparison](state/compare.json) · [Final native events](final/events.json)

The [released package](https://www.npmjs.com/package/@trailhq/trail-code/v/0.30.5) was unpacked without install scripts, checked against its SHA-512 and exercised in a local read-restricted Node process. The archived migration note was given file anchors to all eight READMEs, eight manifests and eight source files. Even with those anchors, standing and prompt text remained identical across the original, harmless edit and reversal. Deletion produced a warning and retained the note. The [upstream stale check](https://github.com/trailhq/Trail-Code/blob/79c3b288cffd4719dcdce683f0d2a1a96c583578/src/notes/stale.ts) checks file presence and named symbols. The evidence concerns a prose change with the path preserved. Different notes, a deliberate refresh, user corrections or a different integration could change the outcome.

MEX ran a deterministic v33 finish on the pinned source, then the native hook on both event adapters. The eight locations share one migration. Each row has eight reads per adapter.

| State | Previous pointer deliveries | Final pointer deliveries | Trail migration note |
|---|---:|---:|---|
| Original | 16 | 16 | Present |
| Final blank lines added | 0 | 16 | Present |
| Policy reversed in place | 0 | 0 | Present without warning |
| Files deleted | 0 | 0 | Present with warning |
| Original restored | 16 | 16 | Present |

Strict source identity still matters for a line reference. The [new comparison](../../join/native/check/package_notice.go) allows checkout line endings and terminal newline variation when the original digest can be reconstructed with zero or one final newline. It keeps the earlier line structure and every other byte significant. More unusual original endings can still need a refresh. A moved notice, a changed paragraph, a redirect, a deletion or a later written reversal must suppress the pointer. It does not infer a new policy from any changed document.

The clean replay alone missed an upgrade problem. With 96 old entries and one new notice, a stored rejection still hid the pointer after the first patch. [Versioning only the package check](../../join/native/check/stage.go) restored the original first-read context in [that same checkout](a4otel/upgrade.json) without deleting its cache. [Intermediate replay](a4otel/retake.json) · [Final proof](proofFinal.out).

## 2. What the old benchmark missed and what it overvalued

[Previous analysis](../next1/report.md) · [Recalculation](audit.mjs) · [Stored ratings, comments and six pinned bases](audit.json) · [Sensitivity calculation](projects.mjs)

The archive contains 712 eligible review objections across 16 development projects. It uses one historical set of Claude traces assessed by two graders. The grader names here do not identify two sets of live coding attempts. The early comparison includes common instructions, the previous MEX replay and archived Trail initialization. Its totals are coverage of review objections, never completed tasks.

| Grader | Frozen MEX / Trail | Reconsider only the SQLFluff rule | Same sensitivity excluding Devicon | Repositories ahead / tied / behind after reconsideration |
|---|---:|---:|---:|---:|
| Claude | 208 / 195 | 208 / 202 | 176 / 183 | 4 / 8 / 4 |
| Codex | 252 / 248 | 252 / 255 | 215 / 221 | 5 / 6 / 5 |

The [SQLFluff review](https://github.com/sqlfluff/sqlfluff/pull/8041) asked for the parallel Markdown change during the documentation migration. Both graders had rejected Trail's migration note on the premise that only one site existed. Both source trees exist at every one of six checked PR bases. Seven objections directly ask for parallel changes. The sensitivity gives credit on those seven alone. It leaves MEX and every original grade untouched. Equal project weighting on this sensitivity gives MEX a mean difference of −1.42 and −1.71 percentage points respectively. Even the frozen figures are sensitive to individual projects.

The symmetric check looked at matches dropped solely by a rule-level correctness verdict after coverage, contradiction and alternative checks. On the stored inventories MEX had 3 such objections under each grader and Trail had 19 and 9. Ten distinct rules across both products were involved. A dropped rule may really be wrong. For example, an apparently useful local convention can overstate a general prohibition. The review found no basis for simply adding the dropped counts to either score.

### Count separate capabilities without giving points for unused memory

On the 457 objections without common coverage under either grader, the original consensus test gave MEX 44 exclusive stored opportunities and Trail four. After the single SQLFluff sensitivity it gives **38 and four**. Of the 38, 28 are from Devicon, including 10 from one alias rule that can overstate an option as a requirement. Excluding that repository leaves 380 objections. Of those, 10 have a qualifying MEX-only match, seven appeared by the end and five appeared before the first edit. Four had a Trail match with neither grader finding an eligible stored MEX counterpart. **Storage and first-edit exclusivity use different thresholds.** Counting early omissions as well raises the Trail-side count from four to eleven under this sensitivity. Six of the seven SQLFluff objections previously counted as exclusive stored MEX opportunities. No retroactive points were assigned for the new product build.

[The underlying comments and matching rules](opportunities.json) provide a more useful breakdown than a single number.

| Case | What the archived material supports | Limitation |
|---|---|---|
| InsForge 1495 | MEX located the canonical shared Zod schemas and types before editing | Two comments concern the same decision |
| InsForge 1337 and 1587 | MEX had the failing regression test convention | Neither reminder reached the trace |
| Bifrost 4897 | MEX prompted related documentation work | The reviewer did not specify every file named in the reminder |
| Jint 3056 | MEX raised workload-specific benchmarks | The reviewer wanted a precise comparison of the new copy path against the prior loop |
| SQLFluff 8365 | MEX recommended checking dialect restrictions | The actual problem was a forbidden COPY_OPTIONS clause. The reminder supplied no such answer |
| Click 3866 and 3896 | MEX gave the target branch at session end | Potentially useful before submission. The trace cannot prove a branch correction |
| OpenTelemetry 4254 | MEX had the docs-only changelog exception | It did not reach the trace |
| OpenTelemetry 4934 | Trail explained where the changelog fragment belongs | This is a different decision from the docs-only exception |
| Paparazzi 2371 and 2393 | Trail knew about upstream rendering ownership and accessibility reporting plans | A broad workaround prohibition can exceed the actual review |
| Click 3837 | Trail supplied a contribution policy | Historical policy needs a current check |

The archive can miss usable rules. There were incomplete alternative grades on 264 of 712 objections per grader in the previous audit. Agreement is a filter and can reproduce the same mistaken premise twice. These counts cannot support a capability ranking by themselves.

## 3. Could better retrieval have fixed the four ordinary edits?

[Prespecified protocol](protocol.md) · [Frozen assignments](plan.json) · [Applied changes](diffs.json) · [Grader](rubric.py) · [Frozen results](scores.json) · [Released local review results](check.json)

We deliberately included a policy covered by MEX, one covered by the comparator, one covered by both and a case where current code qualifies an older recommendation. Four conditions, four edits and two clients gave 32 sessions. The handpicked historical brief tests how useful better selection might be. It is a favorable condition without an answer patch. It cannot establish the best possible result on new tasks.

| Condition | Frozen checks passed | Decisions after inspecting the diffs | Extra context per four edits, estimate | Claude input including cache | Codex input including cache |
|---|---:|---:|---:|---:|---:|
| Standing project instructions | 8/8 | 8/8 | 0 | 274,349 | 302,060 |
| MEX | 8/8 | 8/8 | 1,064 | 358,700 | 295,752 |
| Trail with archived notes | 7/8 | 8/8 | 2,431 | 305,570 | 297,933 |
| Handpicked history | 8/8 | 8/8 | 256 | 316,220 | 287,224 |

The Trail miss changed an adjacent vLLM comment as well as the required error text. The rubric required identical surrounding bytes. The patch preserved routing, avoided global validation and pointed to the correct field. The second column retains the failure and the third shows my unblinded review of the decisions. Two Claude MEX answers had prose before their JSON. The protocol accepts a single complete object after a brace-free preamble. All changes here passed through exact replacement checks. No project test suite ran against a generated patch. Code inspection cannot establish that a patch would merge.

- **Paparazzi dependency upgrade.** MEX specifically protected an independently updatable layoutlib API pin. Trail selected a ByteBuddy note and Gradle 8 compatibility. Ordinary instructions and code also led to the right edit.
- **InsForge API error.** Trail split shared error identifiers from backend-only remediation hints. MEX named the shared schema directory and naming convention. Both clients found the split anyway.
- **Paparazzi documentation.** Both conveyed the boundary between supported JUnit examples and consumer-owned integrations.
- **Bifrost.** Neither selected the strongest per-key routing evidence. The current resolver was sufficient.

Estimated additional text was 56% smaller with MEX than with Trail in the four-edit block. These estimates exclude what an agent later chose to read. Claude used more total input with MEX and Codex used slightly less. Total reported input includes cache. A smaller initial message does not establish lower cost, lower latency or higher accuracy.

### What the clients actually saw

[Capture](study.mjs) · [Release formatting](reach.mjs) · [Tool service](service.mjs) · [Runner](runner.mjs) · [Original inventory reconstruction](intake.mjs)

The signed-in high-effort clients requested Claude Sonnet 5.5 and GPT-6.2 Sol. Claude returned the requested model identifier. The Codex receipt does not independently confirm the served model. The file service supplied a common initial source window, read and search on public subsets only. The 14-call limit rejected 18 extra tool calls across the 52 starts, including the separate follow-up. Complete answers remained eligible. [All call-limit and client flags](analysis.json) are retained.

Both agents received the same captured Claude event text for each MEX condition through the file service. This measures responses to that text. Validation of the two native adapters is separate. There was no trusted live Codex hook experiment. MEX used archived entries and the 61c68263 native release binary. The extra starts used the updated binary only for the new first-read response. The OpenTelemetry investigation added a verified migration notice to the old inventory. No new paid learning occurred.

Trail received its eight archived findings on each project with standing text, prompt retrieval and access to the expanded note bodies. All eight standing lines per project matched the older archived core. Prompt retrieval picked two per edit. Five of eight Trail sessions opened at least one full note. Filenames and dates were reconstructed. There were no archived file anchors for the four edits. The migration experiment separately supplied explicit anchors. The test imported published formatting, search, staleness and local checking functions. It constructed in-memory notes and disabled unused front-matter parsing. The [full product](https://github.com/trailhq/Trail-Code#readme) includes more paths than this experiment exercised. There was no fresh initialization, team, graph or interactive integration comparison.

As a separate check we ran the release's local review function over all 32 applied changes. On the archived metadata it produced findings on the eight documentation diffs only, with eight confirmations, two additional leads and zero conflicts. Artificially assigning every edited file to every note converted two unrelated ByteBuddy leads to conflicts. That stress condition cannot stand in for the real default.

## 4. What to build and what to require first

The [Hatchery study](https://hatchery.build/blog/the-bitter-lesson-for-agent-memory) motivates letting an agent inspect primary evidence. Its conversational evaluations cannot settle how a coding hook should behave. [MemDev-Bench](https://arxiv.org/abs/2610.27524) examines whether earlier experience helps on changing codebases. [VibeMemBench](https://arxiv.org/abs/2609.23570) reports that 11 of 12 solver and memory system pairings failed to exceed their matched memory-off baseline. The useful distinction is between information that matters to the task and information an agent will use correctly. The new sessions test those separately.

1. Retain verified references to current sources and the cheap hook. Keep retrieval, evidence and expiry common across host adapters. Give an agent a path to the exact historical reason and the current exception when those are needed.
2. Before changing extraction or adding another ranking rule, screen fresh public development tasks with ordinary project context and a short handpicked evidence brief. Use separate agents for screening and scoring. Keep all screened tasks in the denominator. Mark which ordinary failures were repaired, which were made worse and which stayed unchanged. A high baseline is a meaningful result.
3. On an independently chosen batch, compare defaults, a cheap general request to check current package guidance, source access, MEX and the complete available Trail path. Freeze dates, task selection, budgets, identities and checks. Pair still-valid decisions with actual reversals, exception requests and irrelevant nearby files. Include unrelated projects and regression tests. Equalize access to primary sources. Avoid repeatedly tuning this same OpenTelemetry example.
4. Report delivered correct decisions and introduced errors separately. Identify the last useful time for every decision in advance. For branch guidance use the branch selection or submission event if observable. Keep an unknown when that event is missing. Count independent decisions and projects alongside objection counts. Require improvement over the simpler baseline without introducing a new error on its paired controls before expanding the mechanism.

## 5. Verification and replay

The local branch `da2/verify-delivery` is at `eb596d0dfc3f53f7bda9597f94abd2c3f44c12ee`. The release binary rebuilt from that commit [matched the tested SHA-256](recheck.out). The [focused Go tests and vet](upgrade.out), [46 Vitest cases](checkFinal.out), [80 source-change events and 334 versioned package checks](proofFinal.out) passed. The 334 include 30 intended deliveries, 262 other reads and 42 older-checkpoint controls. No broad product suite was repeated in this pass.

[Timing](timing.out) measured the no-op hook separately from dashboard launch. Windows failed all six strict checks. Observed p95 ranged from 27.42 to 31.13 ms with a bare-process p95 of 18.28 to 19.17 ms. Ubuntu under WSL2 passed six of six with p95 from 7.80 to 9.20 ms. The Windows run is recorded as a failure even though the subsequent Linux command succeeded. Keep the release hold and existing thresholds.

Recheck the archived results in this directory with the original neighboring archives present. These commands perform no new model calls.

~~~powershell
node audit.mjs
node study.mjs score
python -B diffs.py
node --permission --allow-fs-read=. check.mjs
node --permission --allow-fs-read=. changes.mjs
node --permission --allow-fs-read=. announce.mjs
node owners.mjs score
node extension.mjs score
node analysis.mjs
node projects.mjs
node opportunities.mjs
node verify.mjs
~~~

The receipts and grading history belong to this private experiment. No code or data from the competitor went into the product. No installation, settings changes in the user checkout, external publication, push or independent evaluation.
