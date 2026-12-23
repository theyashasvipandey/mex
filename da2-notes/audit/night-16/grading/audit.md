# Public development audit of learned notes

**Release judgment.** This measurement supports a narrow correction to Hono #5385. It cannot establish a general improvement over v35. Relative to Beta 2, v39 produced 73 more active notes judged both supported and actionable, with a higher pass fraction on each project. Against v35, v39 produced 42 fewer and the pass fraction fell on both projects. The loss is material in these captures. No repeated pipeline draw or same-input stage ablation identifies a general regression rate or a single change responsible for it.

**W3 remains open.** The [release plan](../../../design/oss/0.9/release/0.9.0-test-plan.md) requires at least five projects spanning GitHub and GitLab, two blind labels, at least 90% precision per project, cost against estimate and later-review coverage on the holdout. These are two known GitHub development projects. Both fall below 90% on this diagnostic. There are no later-review coverage measurements here.

## What the judgments say

Both graders had to mark the same evidence card supported and actionable. Every active card was rated actionable by both, so active failures were about support. Split means exactly one passed. Neither means both failed. The stricter grounding check also needs witnessed scope, corroborated source hashes, a nonempty excerpt and no known reversal indicator. Visible requires all presented quotations and a verified primary. These checks do not prove the rule still matches the current implementation. Proposed entries were saved for review and are excluded from active delivery counts.

| Project | Run | Passed / saved | Passed / active | Active rate | Split | Neither | Passed / proposed | Grounded | Visible |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Hono | Beta 2 | 18/34 | 18/34 | 52.9% | 6 | 10 | 0/0 | 18 | 18 |
| Hono | v35 | 39/48 | 38/46 | 82.6% | 5 | 3 | 1/2 | 38 | 38 |
| Hono | v39 | 28/40 | 27/38 | 71.1% | 7 | 4 | 1/2 | 26 | 26 |
| Novu | Beta 2 | 23/56 | 23/56 | 41.1% | 25 | 8 | 0/0 | 23 | 22 |
| Novu | v35 | 119/142 | 118/141 | 83.7% | 17 | 6 | 1/1 | 118 | 116 |
| Novu | v39 | 94/123 | 87/114 | 76.3% | 14 | 13 | 7/9 | 87 | 84 |
| Both | Beta 2 | 41/90 | 41/90 | 45.6% | 31 | 18 | 0/0 | 41 | 40 |
| Both | v35 | 158/190 | 156/187 | 83.4% | 22 | 9 | 2/3 | 156 | 154 |
| Both | v39 | 122/163 | 114/152 | 75.0% | 21 | 17 | 8/11 | 113 | 110 |

Among active entries, Codex alone passed 3, 4 and 5 notes in Beta 2, v35 and v39 respectively. Claude alone passed 28, 18 and 16. At least one judge explicitly marked a contradiction on 4, 1 and 1. The number of joint rejections climbed from 9 to 17 between v35 and v39 even as the active pool shrank. This change cannot be explained simply by less agreement between the graders.

## Why 42 fewer passed active notes

There were 27 fewer saved rows and 8 additional proposals, leaving 35 fewer active rows. Seven more active rows failed joint review, for a total decline of 42. The Hono loss was 11 and Novu lost 31. By channel, ordinary review lessons fell from 140 to 105, docs from 12 to 7 and recent decisions from 4 to 2. These are two decompositions of the same decline.

| Stage | Hono v35 | Hono v39 | Novu v35 | Novu v39 |
| --- | ---: | ---: | ---: | ---: |
| Screened sources | 917 | 917 | 1,178 | 1,178 |
| Units | 459 | 459 | 637 | 637 |
| Triage calls | 13 | 19 | 26 | 26 |
| Triage kept / saved observations | 232 / 230 | 245 / 243 | 378 / 378 | 416 / 416 |
| Saved observations flagged as a rule | 70 | 58 | 185 | 198 |
| Observations linked to a norm | 48 | 39 | 142 | 133 |
| Ordinary writer kept + recorded drops | 74 | 75 | 218 | 207 |
| Ordinary norms retained | 55 | 50 | 151 | 138 |
| Doc rules retained | 13 | 9 | 21 | 11 |
| Proof drops | 5 | 2 | 4 | 3 |
| Gate keeps / recorded verdicts | 46/60 | 39/55 | 143/162 | 126/146 |
| Producer drops | 0 | 2 | 5 | 3 |
| Final saved ordinary and docs / recent | 46 / 2 | 37 / 3 | 138 / 4 | 123 / 0 |
| Active joint passes, review / docs / recent | 32 / 4 / 2 | 22 / 3 / 2 | 108 / 8 / 2 | 83 / 4 / 0 |

The measured decline starts before the final gate. It kept 189/222 versus 165/201. There were 21 fewer recorded verdicts and three additional negative verdicts. Producer drops totaled five in each run. Four fewer recent rows in Novu and one more in Hono complete the saved-count reconciliation. A count of gate verdicts can omit missing responses or bypassed drafts. Writer rows are the sum of retained norms and recorded drops. Stages can use distinct units, aggregate several observations or deduplicate drafts. Treat these as descriptive counts.

Hono writer format drops rose from 1 to 10. Novu format drops rose from 1 to 4 and invalid claim or scope from 8 to 17. On v35 raw replies, all 101 optional reason fields across 292 ordinary rows pass the newer reason-prefix predicate. This tests only that predicate on old replies. v39 stores answer hashes and usage, so it is impossible to separate schema errors, model omissions and grouping changes for the missing rows from this archive.

The complete primary-quotation rule already existed at v35. Six of nine Novu proposals in v39 have just one 26–29-word observation and no primary quote. All six passed blind review. v35 had one such proposal on Novu. The writer permits 30 words and the final route avoids truncating a qualification at the 25-word cap. Hono's two v39 proposals both contain tentative wording. Additional qualification checks can affect activation, but the 42-note deficit is much larger than the total change in proposals.

## Evidence for and against a controlled comparison

- Both v35 and v39 start after source collection using byte-equivalent source data and identical screened arrays, commit, dates, estimates, limits, mixed setup, three-way concurrency and the same synthetic start of 2026-12-14T17:03:00Z. Neither has a recorded failed request, quota stop, resumed invocation or missing usage record. No run hit the ceiling. Each completed with collection gaps. Hono lacks 31 of 65 recent rows and Novu 34 of 65. Novu includes only the newest 1,053 of 1,244 PRs with human comments, history is limited to 2,000 commits, and both projects have page caps.
- Hono's prepared candidates are identical. Novu has 12 changed review anchors, with 147 to 159 after regions, 33 to 43 marked acted on and 39 to 46 strong. Only one final entry in each run draws on a changed anchor, the same #12313 source. Both recent cursors differ. Novu v35 reported unread recent merged PRs. v39 reported gaps checking later code and folder mirror evidence. Native binary hashes differ. v35 traces the intermediate steps, v39 records requests and answer digests. The application tracked the same reference weight profile. The v39 harness leaves displayed dollars null, requiring independent reconstruction from actual calls.
- The model runner and selected defaults show no change. Cheap requests used Haiku medium and best requests used Opus medium. All 132 v35/v39 request reports resolved to claude-haiku-5-5 or claude-opus-5-5, one concrete model each. Hono mixed 13/12 then 19/10 calls, Novu 26/12 then 26/14. There is no evidence for a changed alias default. Logs cannot establish identical service backend weights, sampling state or hidden client settings.
- All 39 original triage prompt hashes recur. None of the corresponding response digests match, including repeats. Hono logged three retries and one split. Exact quote plus source ID recurs for 100 of 230 Hono and 160 of 378 Novu v35 observations. Novu's docs prompt is also identical yet retained docs fell from 21 to 11. No other best-model prompt matched. Divergence exists before many new checks run, and subsequent prompts depend on that divergence. No finish-reason evidence proves output truncation.
- The saved grading rubric, model families, grades, assignment hashes, keys and clean receipts were verified independently. The earlier 74 panels used a shuffled mixed pool spanning Beta 2, v33, v34 and v35. The 32 fresh panels graded 39 Hono and 123 Novu unique new cards twice, with one Hono v39 card reusing an exact archived match. Every card is graded. Identical rubric and evidence clipping do not guarantee identical calibration. Panels have different neighbors and dates. Each arm represents one sampled pipeline outcome. Rule counts share sources and batches, so treating each card as an independent randomized trial would overstate confidence.
- Beta 2 uses the same commits but slightly different time bounds, limits, source preparation and interrupted runs. Hono had 914 sources and 456 units versus 917 and 459. Beta 2's human summary counts 36 and 57 writes including updates. Final reviews and outcomes agree on 34 and 56 distinct saved rows, used here. Earlier historical grades outside the common pool are excluded.

## Which decisions persisted

No pair of arms shared an exact active joint-pass one-line instruction, even before adding scope. This is a poor measure of semantic loss. On v39, 26 of 114 passing active entries share a source ID and hash with at least one active joint Beta 2 entry, and 68 share such a source with v35. The reverse counts are 24/41 and 70/156 respectively. Multiple lessons can share a source, and a single lesson may cite several.

Of the 156 v35 passing active rows, 70 match a v39 passing active row by at least one exact evidence key. Five match a passing proposal and 16 only a disputed active row. Of the remainder, 44 have a v39 observation on the source ID but no such saved-note link, 14 have no matching source observation, and seven are unmatched documentation or recent rows. Those last observation checks use the ID alone. The [crosswalk](audit-claims.json) and [funnel](audit-funnel.json) preserve the individual links.

Across v39's 120 distinct strict active source keys, 19 appear in all three arms, 49 also appear in v35 alone, 8 return from Beta 2 after being absent from v35's passing active set, and 44 appear in neither previous passing set. Twelve previous source keys shared by Beta 2 and v35 disappear. These count source keys, not unique decisions. Examples checked by reading the instructions illustrate the difference.

- Hono #4218/#4279 brings back naming middleware header options `headerName`. Novu #11934 regains support with the narrower provider-specific logging rule.
- Hono #4754 on timestamp rounding and Novu #12103 on provider payload precedence have new evidence in v39's passing set.
- Novu #11176 survives as a passing proposal. Novu #12063 remains active but loses support from one grader after the multi-workspace qualifier disappears.
- Hono #4790 still covers AI-generated PR descriptions despite changed language. Different claims citing the same pull, such as a broad JSX policy and a specific SVG structure concern, should not be conflated.

## Time and reference cost

| Project | Run | Measured tokens / estimate | Difference | Ceiling | Calls | Reference USD | Worker seconds |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Hono | Beta 2 | 573,066 / 566,759 | +1.1% | 793,710 | 24 | 0.9800 | 513 |
| Hono | v35 | 547,494 / 601,641 | −9.0% | 871,150 | 25 | 1.5475 | 454 |
| Hono | v39 | 604,492 / 601,641 | +0.5% | 871,150 | 29 | 1.4175 | 484 |
| Novu | Beta 2 | 980,910 / 910,736 | +7.7% | 1,430,467 | 39 | 1.4466 | 979 |
| Novu | v35 | 1,002,747 / 945,141 | +6.1% | 1,506,355 | 38 | 2.3632 | 737 |
| Novu | v39 | 1,036,541 / 945,141 | +9.7% | 1,506,355 | 40 | 2.4511 | 834 |

Pipeline totals were 1,553,976 tokens at $2.42663 for Beta 2, 1,550,241 at $3.91068 for v35, and 1,641,033 at $3.86860 for v39. The v39 total is about 1.1% lower in reference value than v35 while using 5.9% more tokens. Reference value per passing active entry rose from $0.0251 to $0.0339, still below Beta 2's $0.0592. Use these as admission-price equivalents under the pinned local profile. They are not bills. One missing Novu Beta 2 usage value adds an estimated $0.098764 to the reserved total, making $2.5253921 and 994,465 recorded job tokens for that repository.

Beta 2 worker seconds include upstream work. Its Novu run included waits, pauses and reset. The outcome records 132 minutes and the archived timing records 979 worker seconds, with different timing boundaries. v35 and v39 show elapsed time of the last worker invocation following preparation. The combined time for these two individual projects grew from 1,191 to 1,318 seconds, without any end-to-end latency inference.

## Paired context check

The [predeclared rule](../CONTEXT.md) calls for fewer unsupported keeps, no decrease in jointly supported keeps per project and no new known contradiction. The checks passed directionally, with complete verdicts. The same 78 previously active drafts appeared in both reduced arms with matched ordering. The passage arm also added a scope reminder. It tests both changes together, in a reduced setting without the surrounding production comparisons.

| Sample | Total kept | Joint keeps | Split keeps | Neither passed | Explicit contradiction |
| --- | ---: | ---: | ---: | ---: | ---: |
| Frozen v39 Hono subset | 1 | 0 | 0 | 1 | 1 |
| Hono short / passage | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| Frozen v39 Novu subset | 77 | 58 | 9 | 10 | 0 |
| Novu short | 60 | 50 | 5 | 5 | 0 |
| Novu passage | 60 | 51 | 6 | 3 | 0 |

Relative to short, passage gains four supported keeps (#13399/#13415, #12720, #13561 and #12909) and loses three (#11403, #9804 and #13179). It introduces one dual rejection (#12007) and two split cases (#13546 and #11536), while removing three dual rejections (#13488, #13359, #13260/#13262) and one split case (#13561, a different claim). Both arms reject #5385 and #13021. The net change is one additional supported keep over short. Compared with the original frozen subset, passage would lose seven supported notes. Hono contributes only one tested row. This does not demonstrate a production gain or justify a version change.

The eight short calls used 51,974 tokens. Eight passage calls used 99,141, a 47,167-token increase. Input bytes rose from 71,833 to 192,509. Sum of per-request durations was 180.6 and 182.8 seconds. Fresh quality grading used 325,070 tokens over 32 separate requests. These costs are excluded from the pipeline totals. The local budget profile has no Sonnet entry. Using its maximum fallback for Sonnet and the local Sol profile for Codex gives illustrative upper-profile equivalents of $0.603 short, $0.970 passage and $2.168 fresh grading. These estimates make no prediction about production cost.

## Frozen v40 cross-check

The [independent status calculation](audit.mjs) matched all 74 active ordinary single-description candidates by observation and source. One Hono entry and six Novu entries had exact changed-file scope. Three Novu claims lacked a categorical ban and three lacked the required descriptive citation. Only Hono #5385 would move to proposed. The independent result matches the [prior frozen route replay](../consistency/final/recheck.json). Under that single change the derived active set is 27/37 Hono and 87/114 Novu, or 114/151 overall. Passing proposals become 8/12. There is no fresh v40 grading, extra request, retroactive migration or change in enforcement.

A separately verified recent Hono counterpart correctly describes the supported data paths. Its two missing comment references reconcile against the archived raw bodies. Novu #13021 still overlooks an explicitly supported context. The [source audit](../consistency/alternatives/v40.md) records the pinned code evidence and #12436's narrower trigger. The grading cards are evidence excerpts. They cannot measure currentness, exposure at the right moment, actual changes to an edit or enforcement correctness.

## Reproduction

From this private directory, run `node audit.mjs` followed by `node audit-funnel.mjs`. They read only archived development data and the local pricing table. Existing output is checked by hash. No live call, product execution or external write is required. The [input manifest](audit-inputs.json) binds the first script and its 173 inputs, and [audit-funnel.json](audit-funnel.json) embeds separate digests for 368 inputs and its script. The [summary](audit-summary.json) includes the per-project metrics. The [claims file](audit-claims.json) preserves per-note grades, source links, switch identities and usage. Files are private.

| Artifact | SHA-256 |
| --- | --- |
| audit.mjs | 4955d76bffce82343a87304e622bc39b698829adc52731c3f4b9868f70d0c8e8 |
| audit-inputs.json | 5301b4aaa5ffa99278773db641a3107b0a8738a47b035028879b53615f404676 |
| audit-summary.json | 2d491a4315162c30d42826e7772431c085c919435566ee9cc4a9ac2f10a63bf4 |
| audit-claims.json | d2b953f247e2c35adc256a008ab4711b7c223feea5fd6a74f429d6017c871ceb |
| audit-funnel.mjs | bc8bef9815c01bda04e8c2f6b3fdda62ace3d8265465ebf0cf155cdaddacd34c |
| audit-funnel.json | 7af5a85f32571a493d0b7af5c8fb8988625025fa7e509c0257e2f16ecb7e229e |
