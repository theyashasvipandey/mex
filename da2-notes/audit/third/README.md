# Learn Deeper development comparison, 14 December 2026

**Keep the release on hold.** The native hook recovered the nine-match deficit outside Devicon on the stored development inventories. The result is sensitive to repository choice and to how much wrong guidance accompanies each useful match. The new review caught an overstatement that broke both agents' edits. It also rejected some guidance credited by the benchmark. We have no independent end-to-end win or zero-stale result.

The local commits are [12510957](../../join/src/learn-deeper/recent-decisions.ts) for learning, [23caaf96](../../join/native/delivery/moments.go) for delivery and [f9f82d1e](../../join/src/learn-deeper/route.ts) for source quotation and attribution on the isolated branch `da2/verify-delivery`. The private [adapter checklist](../../design/oss/0.9/other-agents-parity.md) has v32 guidance. Nothing was pushed. No reserve evaluation data was used.

## What the hook actually supplied

The [previous comparison](../round2/README.md) covers 712 usable non-AI maintainer objections across 16 development repositories from a historical replay of 2,231 sessions. One additional objection lacked a usable replay. We use the same standing instructions and defaults for both arms. The comparator adds the saved Trail initialization text from the practice kit. This is a historical reproduction. See [Trail's public learning implementation](https://github.com/trailhq/Trail-Code/blob/d8a59c17/src/learn/bar.ts). We did not import their code or measure their latest product.

For MEX, a hit requires an exact full message at start, prompt, or a successful read before the first mutation. A rule must cover the objection, have a passing accuracy grade and contradict no human objection in that PR. A different rule in the same PR can still be wrong. No credit for a pointer, inferred file load, an abbreviated message with a different grade, or a warning at commit. These are opportunities to help. Only the separate patch studies measured edits.

| Grader | Standing | Trail | Earlier MEX | MEX hook | MEX only / Trail only | Repository wins / ties / losses | Paired 95% range, points |
|---|---:|---:|---:|---:|---:|---:|---:|
| Claude | 180 | 195 | 199 | 208 | 24 / 11 | 5 / 8 / 3 | −1.12 to +5.35 |
| Codex | 219 | 248 | 240 | 252 | 23 / 19 | 6 / 6 / 4 | −1.57 to +2.14 |

Excluding Devicon, Claude gives 176 to each and Codex gives 215 to MEX and 214 to Trail across 621 objections. Earlier MEX had 167 and 205. Including late text would give MEX 229 and 273 across all repositories. Those late numbers are excluded above. The descriptive bootstrap resamples whole repositories together 20,000 times. Both ranges cross zero. These repositories informed development. The result does not meet the requirement to win on most new projects.

[Selection](eligible.mjs) checked both graders and all 16 repositories. We ran the native hook on all 68 PRs across 11 repositories with a known, graded stored rule that could add credit beyond standing instructions for at least one grader. All 68 finished, 2,345 recorded calls, zero denials, zero excluded. A duplicate launch for SQLFluff 8137 refused to overlap. The completed trace appears once. [Raw validation](score.mjs) checks the two Git revisions for every PR, entry digest, binary digests, all raw outputs and decoded text. The harness replays a Claude Code event sequence. Both families graded the evidence. Separate direct and shell adapter tests and controlled edits cover additional behaviors.

The hook is the native candidate from 23caaf96, SHA-256 `2901d71f3615932872c20fe34bf66c195901ce2d54d8bb1698c31614670a81a6`. It ran before commit with the CLI at 7e9d4193. Learned entries were held fixed from the practice archive. The 712-event denominator assigns zero extra credit outside the selected set. Incomplete unseen grades can hide other opportunities. This experiment compares delivery with the historical baseline d8f90b4e. It cannot attribute all recovered matches to the last commit or establish the yield of a clean v32 harvest.

We completed 21 grading packets per family to cover missing exact rendered variants, including recent decision headings and source URLs. [Receipt checks](summarize.mjs) verify prompt fingerprints, every required ID and grade. The 319 MEX early rule deliveries across PRs have no unmatched text after these checks. Extra grades did not change the hit totals. [Full results by repository](report.json) and [pre-overlay score](score.json) are retained.

## Wrong guidance and cost

Only the selected 68 PRs are comparable here. The selection favors MEX opportunities and contains 33 Devicon PRs. Count each early rule once per PR. Flag it if the grader finds it wrong or contradictory. For cost, include MEX learned lines with IDs, including pointers, and the Trail rule bodies. Exclude common defaults and non-rule wrapper text. The estimate is 15,329 vs 21,576 tokens, about 29% less for MEX. This is well short of the fivefold target. It says nothing about full-session cost.

| Grader | MEX flagged | Trail flagged | PRs with any flag, MEX / Trail | Extra clean hits with no other flag, MEX / Trail |
|---|---:|---:|---:|---:|
| Claude | 40 / 319 | 47 / 506 | 38 / 47 | 6 / 1 |
| Codex | 56 / 319 | 37 / 506 | 43 / 23 | 6 / 20 |

The final column is a [stricter sensitivity check](diagnostics.json) on 140 objections within those 68 PRs. It discards all incremental hits in a session if any early rule is flagged. The primary metric allows separate bad advice in the same session. Both graders flagged the same absolute instruction on 32 Devicon PRs. The high share of flagged MEX rules matters even when total counts fall.

The [five matched pairs](../../scratch/third-delivery/pairs.mjs) isolate the native change at 7e9d4193 with identical CLI, entries and events. Total all-call estimates fell from 5,340 to 4,988. Click 3837 fell from 792 to 544, API Platform 8422 from 629 to 582, InsForge 1495 from 1,831 to 1,774. OpenTelemetry 4934 and SQLFluff 8365 were unchanged. Some different rules did reach the agent, including flagged ones. We preserved explicit targets while preventing incidental mentions in examples and phrases spanning a call or line break from spending reminders. [Details and tradeoffs](../../scratch/third-delivery/findings.md).

## Safety and actual edits

The first [controlled file study](../third-behavior/RESULTS.md) used 24 generated and independently applied patches on four known tasks, three arms and two families. On three positive tasks Claude passed one under each arm. Codex passed two with MEX and one each with standing instructions and Trail. Both MEX attempts failed the separate single-asset control. Both other arms passed. A rule banning original artwork caused both MEX attempts to list a missing file. The [pinned guide](https://github.com/devicons/devicon/blob/7330accdbc47e2dc0c19789a48533c4a3c50fe58/CONTRIBUTING.md#L149-L153) permits the original for simple shapes and makes aliases optional.

The new final review includes up to two bounded relevant excerpts from pinned contributor guides for supported review claims. They can establish exceptions and cannot serve as duplicate citations. In the four-rule comparison both reviewers kept the false blanket restriction with no guide. Both removed it with the guide and kept the one-path, one-color condition. After removing incidental project-name matches, the other 24 target rules in the [small comparison](guides39.json) had identical inputs with and without the change. See [the earlier filtered follow-up](../third-behavior/FOLLOWUP.md).

We also ran both reviewers on 69 reconstructed review rules across nine repositories with and without guide evidence. Every target received a verdict. Only the original primary quote survived for these archived reviews. This omits portions of the original proofs, earlier entries, defaults and the full original draft set. Neither review should replace a fresh learning run. Removing rejected rules on paper alone drops the apparent totals to 192–193 for Claude and 233–235 for Codex. The [sensitivity calculation](projection.json) cannot account for what fills the released space. Those are **not measured hook results**.

For Devicon the two new reviews independently rejected the same three stored entries. We replayed the first six eligible PRs in stored order with the committed CLI and hook using the original archive and a second copy with those three entries removed. The private directory named `ref46-claude` represents both reviews. [Raw-pair verification](refill-score.json) includes six matched sequences per condition, 120 calls per arm, 12 human objections, no unknown early grades or denials.

| Actual Devicon replay | Archived | Three removed |
|---|---:|---:|
| Full early rule deliveries | 24 | 14 |
| Estimated early learned tokens | 1,104 | 566 |
| Estimated all-hook tokens | 5,000 | 4,282 |
| Clean learned matches, Claude / Codex | 3 / 4 | 2 / 3 |
| Flagged deliveries, Claude / Codex | 6 / 6 | 0 / 4 |

Both graders lost DEV30 because the old rule demanded an alias. A current guide explicitly makes aliases optional. On four PRs the hook filled the space with naming and tag rules. Codex flagged the naming instruction because the pinned manifest already contains `dot-net`. The guide disallows hyphens in a submission. One existing name in 578 has a hyphen. Preserve that disagreement rather than removing its penalty. A late SVG fill-color rule also entered all six traces.

On the first recorded manifest read in 2659 there was no replacement line. We collected [eight fresh edits](../third-behavior/ref46/REPORT.md) with all 15 current defaults and both actual messages. Both Claude and Codex failed Apex under the archived guidance, passed with the three entries removed, and passed Angular Material both ways. All generated files matched the earlier corresponding outputs byte for byte. The filtered result ties the earlier standing and Trail controls on these tasks. These are controlled, tool-free patches with verified native message inputs. They do not establish general prevention in autonomous sessions.

## Evidence and rejected approaches

- The v32 writer requests eight representative citations. The checker can now verify up to 24 and requires more than one non-reverted PR above six. Every quote must verify before deduplication. Compact notes keep up to eight distinct normalized sources. Complete network checks remain separate. A process instruction can preserve its condition up to 600 characters. Unsafe shortened labels fall back to PR numbers. Existing checkpoints retain the old behavior.
- [Eleven archived responses](../../scratch/third-extract/RESULTS.md) gave 48 to 49 parser findings after reconstructing closed-PR grants. The alternate OpenTelemetry reply went from four to five. With the actual pinned duplicate check the writer received 6 vs 16 process observations. Both model families generated migration guidance and failed the independent source requirement for that process rule. Both kept a qualified Towncrier instruction. No new migration rule or delivery credit is claimed. See [Claude](otel41-claude.json) and [Codex](otel41-codex.json).
- [Triggering prerequisites from a fix title](../../scratch/third-delivery/prerequisite-REJECTED.md) exposed a missing source and overstated a qualified test recommendation. It displaced other guidance. We excluded the prototype.
- [Windows startup experiments](../../scratch/third-timing/README.md) isolated a transitive dependency that eagerly initializes Winsock. A diagnostic build saved median 3.46 ms with counters off and 3.10 ms on. It required changing the external dependency and could not establish a passing p95. No product dependency or threshold was changed.

## Fresh document extraction

We [ran the document writer](docs.mjs) on one complete pinned contributor guide including eight harvested passages. This test used no review outcomes or target examples in the prompt. A variant asked the writer to preserve the trigger, including the difference between adding and updating. We checked each reply with the real parser, proof, routing and final review, without prior entries or other files in the document batch. This targets the naming rule exposed by the refill. It omits the rest of a learning job.

| Family | Standard parsed / kept | Variant parsed / kept | Did the variant limit the name constraint to creation? |
|---|---:|---:|---|
| [Claude](docs-claude.json) | 16 / 4 | 26 / 7 | No |
| [Codex](docs-codex.json) | 36 / 10 | 36 / 13 | Yes |

Both standard replies kept a naming rule without the requested limitation. The simple-logo exception appeared in three draft responses with the same quote beginning “In this case”. That excerpt omits the previous sentence defining the condition and did not pass the existing proof. Neither a larger number of rules nor higher acceptance establishes accuracy. We excluded the inconsistent prompt variant and preserved the quote checks. A stronger treatment would need to keep the actual condition and action together through extraction, publication and delivery, with independent checks for new and existing entries.

## Complete source quotations

The writer could return 30 words. Personal notes can retain 25. The old route copied a prefix even when a condition or exception fell beyond it. An actual archived excerpt ended at “and not” with the excluded subject missing. A later supporting quote could also be attributed to the first PR. Two [regression tests](../../scratch/join/proof48red.log) failed against 23caaf96. A separate [prompt test](../../scratch/join/doc49red.log) failed on the earlier request.

The last commit asks document writers for at most 25 words including conditions and exceptions. Publication accepts a complete verified excerpt from the available supporting sources. When the matching PR occurs after the first six, its check receives a slot within the existing limit. Without a complete alternative the ordinary rule stays proposed, with the full underlying document check. The old prompt remains byte-identical for earlier versions. The code retains the historical route for those versions. Recent decisions have their own limits.

In [114 parsed drafts](quote-impact.json) across the four archived replies, rerunning the compatibility path matched all earlier routes. Applying strict publication without changing those replies moved 7 of 34 passing drafts back to proposed. These counts include repeated drafts and rejected prompt variants. On the two original prompts alone that change was 14 to 11. With [the new prompt](docs50.mjs), Claude produced 15 parsed drafts and 2 kept. Codex produced 36 and 10. [All 12](quote-audit.json) retained complete verified excerpts. The gate was run on the guide alone. The number kept is no measure of whether the policy was useful. The fresh Codex reply still includes the disputed name constraint.

An [isolated HTML list item experiment](items.json) allowed 55 additional quote checks out of 91 sampled occurrences from the six replies. Treating each item as standalone also detached a lockfile-replacement instruction from the parent heading limiting it to an integrity error. The experiment was excluded. Contributing guides can encode important conditions outside the quoted item.

The [original receipt index](receipts.json) and [quotation follow-up](quote-audit.json) cover 138 distinct tool-free replies in this pass, 48 high-effort and 21 medium-effort per family, including development iterations and rejected experiments. These were Claude Opus 5.5 and GPT-6.2-sol subscription sessions. The index counts responses, not independent tests. No reserved comparison or direct API key runs.

## Committed build and latency

On f9f82d1e we [replayed the first eligible PR](current.json) from each of the 11 repositories represented in the delivery experiment. All 434 calls matched earlier event sequences, visible text after ignoring only the per-message envelope ID, delivery records and token estimates. No denials or exclusions. The original notes and native binary were held fixed. This checks compatibility with existing notes, leaving the impact of a complete fresh harvest unmeasured. [Final verification](verified.json) binds the CLI, hook, revision, test results and timing logs.

At f9f82d1e the [build](../../scratch/join/build50.log), [type check](../../scratch/join/typecheck50.log), [925 tests across 64 suites](../../scratch/join/learn50.log) and [source comparison](../../scratch/join/verified50.log) passed. Both logged revisions agree and 3,437 tracked files matched the test snapshot. The earlier 23caaf96 build had [923 passing tests](../../scratch/join/learn43.log). The final commit left its native Git tree unchanged. Go vet and [38 native packages with tests](../../scratch/join/go38.log) passed on that source. Native functional tests ran separately from timing.

Each row below represents three independent runs of 200 no-op calls, with a paired bare process for each measurement. The limit is 17 ms p95 or at most 8 ms over bare. No limits changed.

| Environment | Counters | Hook p95, ms | Bare p95, ms | Passes |
|---|---|---|---|---:|
| [Windows](../../scratch/join/strict43-1.log) | off | 27.30, 28.24, 32.13 | 17.90, 19.05, 21.39 | 0/3 |
| Windows | on | 32.20, 30.23, 30.64 | 20.11, 18.86, 19.30 | 0/3 |
| [Ubuntu in WSL2](../../scratch/join/linux-strict43.log) | off | 9.07, 8.41, 7.66 | 3.97, 3.67, 3.57 | 3/3 |
| Ubuntu in WSL2 | on | 9.43, 9.28, 9.19 | 3.91, 3.71, 3.07 | 3/3 |

Windows exceeded bare by 9.19–12.09 ms, so the allowance failed even after accounting for process startup. Linux used its temporary filesystem. The platform results are separate. The Windows diagnostic files remain local after automatic review blocked optional bulk cleanup.

## Local reproduction

From the private da2 directory run this PowerShell check while the checkout and build match the recorded revision. It reads frozen local traces, practice inputs and subscription receipts without external requests.

```powershell
foreach ($name in 'eligible','score','summarize','projection','refill','refill-score','diagnostics','quote-impact','quote-audit','current','verify-final') {
  node "audit/third/$name.mjs"
  if ($LASTEXITCODE) { throw $name }
}
node audit/third-behavior/refill-verify.mjs
```

The patch checks are documented in the [edit report](../third-behavior/ref46/REPORT.md). Keep evaluation inputs and receipts private.
