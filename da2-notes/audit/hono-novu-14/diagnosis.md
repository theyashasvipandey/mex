# Learn Deeper on Hono and Novu

**Keep the current delivery work. Hold the current learning changes as an upgrade to beta 2.** On the same paired histories, 50 beta 2 entries passed both reviewers, versus 30 current entries. Two of the current 30 still need confirmation. The pass rate improved by 5.7 percentage points, but the number of passing entries fell 40%. The old system was also too willing to turn advice into enforcement.

[Browse all 139 entries and replay traces](Learn%20Deeper%20on%20Hono%20and%20Novu.html) · [Metric table](C:/mex-test-tmp/da2/audit/hono-novu-14/measures.csv) · [Original plan](C:/mex-test-tmp/da2/audit/hono-novu-14/protocol.md)

| Build and repo | Active worker | Reported tokens | Reference value | Saved / active | Passed both | Pass rate | Pattern proven |
|---|---:|---:|---:|---:|---:|---:|---:|
| Beta 2 · Hono | 8m 33s | 573,066 | $0.980 | 34 / 34 | 16 | 47.1% | 1 |
| Current · Hono | 8m 54s | 473,126 | $0.961 | 17 / 17 | 9 | 52.9% | 0 |
| Beta 2 · Novu | 16m 19s | 980,910 | $1.447 | 56 / 56 | 34 | 60.7% | 2 |
| Current · Novu | 15m 22s | 906,978 | $1.593 | 32 / 30 | 21 | 65.6% | 0 |

On Hono, GPT accepted 16 and 9, while Sonnet accepted 24 and 11. On Novu, GPT accepted 34 and 23, while Sonnet accepted 38 and 23. Both independently preferred beta 2 by total supported, actionable entries on each repository. The same ordering survives a looser rule that accepts either judge, 62 versus 36 across the two repos. Neither scoring method measures every learnable decision. A saved entry may bundle several instructions, overstate a broadly useful point, or duplicate another entry.

## Where the guidance went

**The review read was comparable.** Both builds captured the same PR numbers, titles, bodies and update times for 587 Hono and 1,244 Novu PRs with human content. The Novu run budget included the newest 1,053. After filtering, both had 1,178 Novu source texts. Hono had 914 shared source IDs, 913 with identical text, plus three cause commits for the current build. Source text parity does not imply identical prompts.

**The largest loss appears between reading and saving.** Stored observations went from 261 to 225 on Hono and 408 to 399 on Novu. The counts of those observations linked to final entries fell from 89 to 20 and 109 to 48. Supporting PRs fell from 74 to 18 and 96 to 45. Of 28 passing beta 2 entries whose matched source IDs were absent from current notes, 24 had at least one such ID in the current observation store. The same source can convey a different point. This identifies where to look, without assuming 24 identical ideas survived triage. [Hono overlap](C:/mex-test-tmp/da2/audit/hono-novu-14/hono-overlap.json) · [Novu overlap](C:/mex-test-tmp/da2/audit/hono-novu-14/novu-overlap.json)

- **Hono.** Both packers gave the 261-observation set three groups and the 225-observation set one. The 256-row cap requires splitting the larger one. The two actual jobs produced 44 versus 14 norm drafts, plus 11 doc drafts each. The current build also rejected 14 drafts for decision evidence. With different source interpretations and writing calls we cannot attribute the size of the loss to grouping alone. [Replayed pack sizes](C:/mex-test-tmp/da2/audit/hono-novu-14/hono-validated.json)
- **Novu.** Both versions processed six identical saved writer replies in an offline replay. All six reconstructed prompt digests matched the originals. The older parser kept 97 drafts and the current parser kept 85. The current checks removed 13 drafts and admitted one different draft. This isolates acceptance logic on these replies, before later checks. It does not explain all 24 fewer final entries. The actual live jobs had 58 versus 38 norm drafts and the evidence gate dropped 7 versus 14 entries. [Replay data](C:/mex-test-tmp/da2/audit/hono-novu-14/parser-replay.json) · [Code](C:/mex-test-tmp/da2/audit/hono-novu-14/crosscheck.mjs)

## Cases to keep as regression checks

| Case | Observation |
|---|---|
| [Hono callback behavior, PR 4755](https://github.com/honojs/hono/pull/4755) | The reviewer illustrated passing `c.json` as a callback. Beta 2 preserved that compatibility requirement. The current observation kept a general statement about breaking changes. The current hook delivered the useful rule when given beta 2’s notes. |
| [Hono import order, PR 5442](https://github.com/honojs/hono/pull/5442) | The current build recorded the decision to use the formatter for import order. Only beta 2 retained it in the final inventory. |
| [Hono cookie signatures, PR 5589](https://github.com/honojs/hono/pull/5589) | The current build captured the name-and-value signature and version boundary. Both judges accepted the note and the [pinned implementation](https://github.com/honojs/hono/blob/aa9467bcdbb4fc82e2b94c12d6d7cf2692c432d6/src/utils/cookie.ts#L45-L48) confirms it. The matched cookie task received no corresponding reminder. |
| [Novu provider integration, PR 9975](https://github.com/novuhq/novu/pull/9975) | The current parser rejected the guide instruction from both sets of replies. Beta 2 saved it. Both judges supported it, and the [current contribution guide](https://github.com/novuhq/novu/blob/4d06a8910cad65b0bcdabc197da9d216fafc25b8/CONTRIBUTING.md#L93) corroborates it. |
| [Novu tenancy, PR 12676](https://github.com/novuhq/novu/pull/12676) | Both learned to avoid `tenantId` for tenancy resolution. Beta 2 also named the replacement, `contextKeys`. The current note omitted that positive step. |
| [Hono return types](https://github.com/honojs/hono/pull/4558), [Novu analytics](https://github.com/novuhq/novu/pull/12436), [Novu service injection](https://github.com/novuhq/novu/pull/12139) | Beta 2’s patterns each stopped the matching edit and allowed a control. Both judges found the saved rules stronger than the cited feedback. The current build blocked none, including when the newer delivery stack received the old notes. No test here demonstrates reliable enforcement of a genuine mandatory rule. |

## Why the earlier Trail result is compatible

The [712-objection comparison](C:/mex-test-tmp/da2/audit/third/README.md) kept learned entries fixed. Without Devicon the two graders scored MEX versus saved Trail instructions 176–176 and 215–214. It measured exposure to usable advice before an edit. It included a development hook and did not measure a fresh beta 2 run against Trail. The [separate controlled edit study](What%20MEX%20can%20prove.md) also used a development build. Neither ranks beta 2 against Trail Code.

| Matched read scenarios | Any guidance | Relevant guidance | Relevant with underlying entry passing both judges | Relevant / all advice lines | Re-check pointers |
|---|---:|---:|---:|---:|---:|
| Beta 2 | 8/20 | 3/20 | 2/20 | 5/16 | 40 |
| Beta 2 notes with current delivery | 19/20 | 7/20 | 4/20 | 8/47 | 0 |
| Current | 11/20 | 4/20 | 0/20 | 4/13 | 0 |

The middle row uses the same saved files, verified byte for byte, and the newer index, checks and hook. It produced more opportunities and more distractions. A separate blinded GPT pass classified the visible lines by task relevance. The stricter intersection uses the entire underlying rule, even if only part of it was rendered. It is a diagnostic added after the main comparison. The four relevant current reminders concerned JSX, router rejection, middleware documentation and SDK decorators. Three had two overstatement votes and one had a split vote. This does not mean every instruction was useless. No agent completed a task in this replay. [Hono judgments](C:/mex-test-tmp/da2/audit/hono-novu-14/judge/hono-relevance-scores.json) · [Novu judgments](C:/mex-test-tmp/da2/audit/hono-novu-14/judge/novu-relevance-scores.json)

## Cost, time and limitations

The two active worker times sum to 24m 52s and 24m 16s. After including offer time, the corresponding totals are 25m 47s and 26m 22s. Runs overlapped. The separate cold previews took 66 versus 64 seconds on Hono and 229 versus 217 seconds on Novu. Each Novu run spent about 54 additional minutes waiting for the same Claude account to reset. The elapsed times from starting the offer to finishing were 70m 58s and 70m 33s on Novu. Product time counters include the benchmark clock change. Real worker timing comes from the harness.

The builds used 1,553,976 and 1,380,104 reported tokens. At fixed MEX weights the reference values were $2.427 and $2.554. Haiku use fell while the current build spent more on Opus cache writes. Value per passing entry rose from $0.049 to $0.085. The Novu job counters include 13,555 and 29,633 tokens reserved for the two interrupted calls. These explain the difference from the summed model reports. No invoice was measured.

One run per build and project, with native mixed Claude Code inference on a single machine. No initial setup rules. All jobs finished with source gaps, including long discussions, verification and file retrieval limits. A harness issue paused work before inference. An unused deferred offer and a startup assertion were excluded. Review dates were aligned and then real time was used for the reset. The local [interactive audit](Learn%20Deeper%20on%20Hono%20and%20Novu.html#limits) includes every gap. The [December 1–3 owner notes](C:/mex-test-tmp/da2/design/oss/0.9/implementation/knowledge-09/handoff.md) describe earlier builds and different histories. Their numbers cannot replace the release-tag baseline here.

**Decision.** Keep the narrower attribution and the option to advise instead of block. Restore specific actions, exceptions and corroborating documentation between triage and publication. Use the saved cases above as checks, including negative controls. A wholesale rollback would bring back overbroad enforcement. A release claim that the current engine learns more useful guidance conflicts with both paired runs.
