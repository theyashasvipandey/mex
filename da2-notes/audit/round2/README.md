# OSS-98 learning and delivery checks

14 December 2026, private development work on `da2/verify-delivery`. **Hold the release comparison.** The new writer and final review did better on a deliberately difficult sample. A head-to-head advantage on independent projects remains unproven. The held-out key stayed sealed. The local commits are `de61eeef` for learning and `7e9d4193` for delivery.

## Verification at 7e9d4193

Build, type check, [917 tests across 64 suites](../../scratch/join/learn34.log), Go vet and [38 native packages with tests](../../scratch/join/go31.log) passed. The functional Go suite used the same native tree and ran separately from strict startup checks. WSL2 passed six of six strict checks with p95 of 8.01–9.69 ms. Windows failed six of six at 33.71–37.62 ms, 11.72–15.38 ms over the paired bare processes. The original release thresholds are 17 ms or at most 8 ms over the bare process. See [the engineering record](../../progress/join.md).

## Targeted hook comparison

The [paired replay](delivery.json) held the previously built CLI, stored learned entries, PRs and hook event order fixed. The baseline executable came from the earlier native tree shared by 1ccaa339 and 00032bf2. The new executable was built with just the delivery diff now in 7e9d4193. The trace's Git checkout revision is 00032bf2 in both arms, since the replay ran before commit. The different hook digests and identical CLI digest are recorded in the report. The replay host was Claude Code. Separate native fixtures tested Codex shell reads.

We chose Bifrost because a known clean omission involved an extension and a directory named together. The set contained the four matching PRs with graded objections and the first ten other matches in stored order. PR 4435 failed on both arms. Three of its 212 listed paths are absent from both Git trees. We excluded that pair, without a replacement or shortened file list. This leaves 13 pairs and four non-AI objections. The raw job exited 2 because of this exclusion. Run `node audit/round2/delivery.mjs` to recheck the pairs and exclusions.

| Measure | Earlier hook | Candidate |
| --- | ---: | ---: |
| Calls | 1,003 | 1,003 |
| Sessions receiving the conditional reminder | 3 | 13 |
| Clean early matches under each grader | 0 | 1 |
| Estimated hook tokens | 7,564 | 7,976 |
| Denials | 0 | 0 |

The single recovery was BIF158 on PR 4897, on the read of `docs/providers/custom-providers.mdx`. The reminder asks for documentation and README updates when behavior changes. No other early rule ID was lost or introduced. The additional 412 estimated tokens amount to 5.45% in an intentionally concentrated sample. Ten sessions had no graded objection. We cannot infer usefulness in those sessions, or that a read alone means behavior changed. This is a measurable local tradeoff, without a new overall win. The rule stayed conditional.

## Comparison on stored data

The historical integration replay used d8f90b4e. Of 713 non-AI maintainer objections in 16 repositories, one had no usable replay. For the remaining 712, both arms receive identical standing instructions and checkout defaults. One adds the reproduced Trail rules in the score kit. The other adds only exact, observed, full learned MEX replies before the first edit. This gives Trail the benefit of its static text and excludes modeled MEX file loads. An eligible rule must cover the event, pass the repository accuracy check and contradict none of the human objections on the same PR. Separate wrong advice can still exist in the same session. No prevention by a live coding agent can be inferred.

| Grader | Standing instructions and defaults | With Trail | With early MEX | MEX-only wins | Trail-only wins | Difference in percentage points |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Claude | 180 | 195 | 199 | 17 | 13 | +0.56 |
| Codex | 219 | 248 | 240 | 12 | 20 | −1.12 |

Every early clean MEX learned hit came from Devicon. Removing that project leaves 167 vs 176 for Claude and 205 vs 214 for Codex, MEX first, out of 621. A paired descriptive bootstrap with 20,000 resamples of whole repositories gave 95% ranges of −2.60 to +4.38 and −3.09 to 0.00 points. Development data has already influenced product choices. These ranges illustrate concentration, with no confirmatory interpretation. See [the comparison](compared.json), [bootstrap](interval.json) and [misses](misses.json).

Two missing historical hashes were checked with the original practice kit packets and both model families. All 33 BlueBubbles and 35 OpenTelemetry comment pairs were negative for coverage and contradiction. Neither rule was judged wrong, but the kit supplied no matching file excerpt for either. The overlay closes the visible gaps only. Unseen inventory grades remain incomplete. Checks in [compare.mjs](compare.mjs) bind the stored grades and entries to the original digests, assert equal standing instructions and report missing lookups. The original caches and scores were left unchanged.

On the smaller earlier paired sample, both graders independently found zero additional matches and zero contradictions among the 26 blinded disputed pairs. For 29 source questions, the first-quote-only judgments agreed on two apparent overstatements. With all available linked reviews and the pinned contributor material, Claude returned 27 supported and 2 unknown. Codex returned 25 supported, 2 unknown and 2 overstatements. One first-quote flag was unsupported by the fuller record. The component-local test convention was explicit in the guide. Full-context assessment still left one of the 12 previously ungraded early instructions unresolved for both graders. This check tests evidence, not the kit's broader wrong-advice question. See [source results](contexts-result.json).

## Fresh writer and reviewer comparison

We selected 107 saved observations across API Platform, Click, InsForge, OpenTelemetry Python Contrib and SQLFluff. The sample contains evidence for disputed rules, unlinked single-review cases that either parser could resolve, and six additional unlinked review threads per project. The inputs predate the cutoff for each repository. They were selected for diagnosis, so prevalence and effect sizes cannot be extrapolated.

Each model wrote twice per project on the same observation rows, once per version. Each draft passed through the actual parser, proof, routing, pinned repository evidence collection and model gate for that version. The experiment used empty prior knowledge and defaults, without the original patches, new mining, pattern generation, bundled repair, installation or later delivery. Results count gate decisions, before publication. The first arm reproduces the previous prompts and parsing using the compatibility switches. A single sample per arm cannot separate a prompt effect from sampling variability. The [verified replay](verified.json) checked prompt identity and re-parsed every saved reply.

The two reviewers independently saw 66 distinct retained texts with their scopes and supporting quotations, without the model, version or earlier verdict. There were 68 retained occurrences across arms. A disputed scope is counted conservatively even if other evidence may exist.

| Writer | Version | Passed proof | Kept | Both support | Both flag overreach | One flags overreach | Other uncertainty |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Claude | 30 | 20 | 15 | 3 | 8 | 4 | 0 |
| Claude | 31 | 25 | 17 | 9 | 3 | 4 | 1 |
| Codex | 30 | 21 | 18 | 13 | 1 | 3 | 1 |
| Codex | 31 | 23 | 18 | 14 | 1 | 2 | 1 |

The writer now recognizes a narrow trial from one review. Five of six retained trials from that exception had support from both graders. The sixth, about routing under a functions prefix, split the graders. The parser-only check on [333 hypothetical proposals](../../scratch/next-extract/RESULTS.md) measures something different. In the fresh study, the newly resolved RPC router proposal was dropped for overreach. Two package version reminders were grouped by the writers. Parser recovery does not establish activation.

A second issue surfaced when the gate cited AGENTS.md line 67 twice. The header omitted that line, but the same target's search excerpt showed it verbatim. The corrected parser resolved this one result as a duplicate and left the other 88 unchanged. The malformed references in the tests still fail.

We separately rechecked the ten revised examples flagged by at least one reviewer using xhigh effort and the pinned guides. Three had support from both reviewers, six split or remained inconclusive and one was judged an overstatement by both. The Python annotations instruction had extended a preference for new code to a requirement for new and changed code. A new activation check holds a stronger paraphrase as proposed when all the general review evidence states a preference. Replaying all 89 saved drafts through [the final route](final.json) changed only that status. The change was motivated by these results, so this is a regression test. The original blind grades above stand. Remaining interpretation risk includes judgments about local remarks, implied conditions, other languages and missing context.

Opus 5.5 and GPT-6.2 Sol were used through their subscription CLIs. Matched comparisons used medium effort, with the extra xhigh check reported separately. Across this round there were 71 Claude responses and 70 Codex responses including grading, proposals and diagnostics. Claude reported approximately $6.67 in API-equivalent usage. This is not a bill or an estimate of the cost of running the product. No API key, direct pay-per-token job or held-out proof run was used.

The [measured stage costs](usage-results.json) cover the five paired writer and gate calls per arm and model. On Claude, input including cached tokens rose from 98,976 to 103,046 and output rose from 11,525 to 15,834. API-equivalent usage rose from $1.02 to $1.14. On Codex, input rose from 108,057 to 109,804 and output rose from 8,790 to 9,474. No comparable dollar figure was returned. These figures exclude the separate invalid-citation retry, which the final parser avoided on replay. They include the CLI overhead and omit harvesting, triage and publication. The two-stage comparison used ten calls per arm for each model. Do not extrapolate to full repository costs.

## Architectural decisions

Use the verified quotations already produced by the proof step. Pass up to four complete distinct quotes totaling at most 1,800 UTF-8 bytes per eligible rule to the existing review call. Keep them out of the shared prompt prefix. Do not add a persistent transcript or a second model stage. Larger inputs can increase batch count. Versions 22 through 30 retain their previous prompts, parsing behavior and batching on resume.

- Both families kept all ten synthetic controls without quotes. With quotes, each retained the five supported actions and rejected the five overstatements. On 24 reconstructed historical targets, Claude changed no decision. Codex dropped three formerly kept instructions and changed one rejection reason. Both kept the component test placement rule. These are selected diagnostic checks.
- Adding dates, observed scopes and generality labels to the same 48 revised drafts removed two disputed rules, also removed a supported rule and admitted two previously rejected rules. This failed the [advance criteria](scope-claude.json). The extra labels were left out. No result from that variant replaces the frozen comparison.
- Keep the shared delivery checks and proof requirements. Do not convert arbitrary mirror filename matches into early recommendations. [The mirror probe](../../scratch/next-delivery/findings.md) found 32 additional candidate exposures across four rules with conflicting accuracy grades.
- [RepoNorm](https://arxiv.org/abs/2610.07757) motivated the distinction between evidence for the action and evidence for when it applies. The study of [repository context files](https://arxiv.org/abs/2602.11988) motivated measuring extra text and agent behavior separately. Neither paper establishes the results of these MEX experiments.

## Real model proposals

[Pilot results](../behavior/RESULTS.md) and [pre-cutoff evidence](../behavior/PRIOR.md) cover 18 independent text-only proposals and 12 blinded panels on three development tasks. Claude gained one criterion against defaults, with a split against Trail. Codex tied. None of the six learned lines specified the action that earned that one gain. These are single-turn proposals. Tool use, completed patches and follow-through remain unmeasured.

## Local reproduction

Run the read-only analysis scripts from the private da2 directory. Use `node audit/round2/report.mjs`, `node audit/round2/compare.mjs`, `node audit/round2/interval.mjs`, `node audit/round2/context-score.mjs` and `node audit/round2/grade-score.mjs`. The scripts use the frozen development files and write derived reports only. Stored product bundles live under scratch/join/version5. The original method scripts with model calls are separate. Avoid re-running the generation and grading scripts unless a new experiment is intended.
