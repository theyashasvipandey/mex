# MEX Learn Deeper development result, 15 December 2026

Keep the narrower decision writer, intact instructions, recovery of incomplete review diffs and more selective read hook in the integration checkout. The largest improvement here is fewer weak instructions entering a personal record. Evidence for new coverage is mixed. Work remains on distinguishing tasks in one file, preserving useful decisions when selecting fewer, and measuring a real coding outcome.

Local checkout [da2/verify-delivery](C:/mex-test-tmp/da2/join) at d13c12fe plus local edits. [Source and evidence hashes](sources.json) identify the snapshot. Continue from this checkout and [verified.exe](verified.exe). The previous [ordinary writer](../preserve-15/REPORT.md) and [delivery](../serve-15/REPORT.md) remain historical comparisons. This is private development evidence.

## What changed in the product

- The [review reader](C:/mex-test-tmp/da2/join/src/learn-deeper/harvest/forge.ts) and [region matching](C:/mex-test-tmp/da2/join/src/learn-deeper/harvest/regions.ts) use a longer copy of a truncated diff already present on the same PR. The file, commit, right side, header and complete prefix must agree. The fix still needs a location in the merged file. Preserve the original anchor and quote. A conflicting extension gives no new alignment. Inserting code between retained lines no longer earns change credit on its own. An exact explicit suggestion has separate checks.
- The [writer](C:/mex-test-tmp/da2/join/src/learn-deeper/writer-prompts.ts) asks for the smallest complete future action, including conditions and exceptions. Reviews can support one decision when the trigger, action and reason agree. The [parser](C:/mex-test-tmp/da2/join/src/learn-deeper/recent-decisions.ts) targets 200 characters, accepts a complete action up to 240 and a reason up to 320, then withholds an oversized item. This avoids ending on a fragment such as “Don't copy logic into new”. The process writer keeps its separate observation limit. Fresh jobs use pipeline version 37. Prior jobs resume with their own prompt and parsing behavior.
- The [native read hook](C:/mex-test-tmp/da2/join/native/delivery/task_read.go) can defer a reminder when only the module name overlaps, the request mentions disconnected parts of the subject or the task excludes the relevant change. A request about the actual recommended action can still support a file match. No new provider, prompt-time message or model request is required.

## Matched review extraction

The [study](study/README.md) uses 132 public merged PRs and 312 inline comments in six batches. The comparison uses selected functions from [Trail Code at the recorded revision](https://github.com/trailhq/Trail-Code/blob/8d589dd374a45d8292919ba81d34c08ca1656ca8/src/notes/pr-reviews.ts#L289-L371) on the same underlying review evidence. The study documents the schema, input and transport differences. A passing finding had to satisfy both blinded model reviewers on support, actionability and durable project value. The denominator is the number retained by that writer's parser and quote checks. Smaller denominators can raise the fraction while losing coverage.

| Evidence | Prior MEX | Reference component | Revised MEX |
| --- | ---: | ---: | ---: |
| First four batches, used for development | 9/19 | 10/27 | 11/14 |
| Two additional batches, unseen during selection | 6/12 | 6/13 | 6/10 |
| Total | 15/31 | 16/40 | 17/24 |
| Hono | 6/12 | 7/16 | 6/8 |
| Novu | 9/19 | 9/24 | 11/16 |
| Distinct PRs cited by passing findings | 17 | 17 | 20 |
| Reported writer tokens | 131,894 | 105,375 | 133,166 |

The revised writer used 1.0% more tokens than the prior MEX writer and 26.4% more than the reference. It covered nine new source PRs while losing six compared with prior MEX. The number of accepted decisions tied in the additional batches. On Hono the reference retained one more passing finding overall. The two reviewers also rank the arms differently on their own. These results support testing the more selective approach further. They cannot establish product superiority.

## Publication and actual hook output

Each prompt's stored replies went through the same complete parser and the production publication routine in private copies. Each cohort started separately. Both prompted arms used the same paths, binary and fixed ordinary inventory. [Eligibility details](publication/REPORT.md) and [entry-level results](publication/paired.json) distinguish missing file scopes, the command sanitizer, process observations and ordinary-rule overlap. Three process observations are outside this comparison. No ordinary model calls were regenerated.

| Jointly accepted / active trials | Prior selection | Revised selection |
| --- | ---: | ---: |
| Empty personal record | 13/27 | 13/19 |
| With ordinary rules already active | 7/19 | 8/10 |
| Additional batches alone, empty | 6/12 | 5/9 |
| Additional batches alone, ordinary rules present | 4/8 | 4/5 |

Adding 44 Hono and 137 Novu ordinary entries approximates the real order of publication. The newer arm gained accepted guidance on class name slugs, chat cards, device-auth naming and ClickHouse sort keys. It lost accepted findings from Hono #5541 and Novu #12007 and #9648. The shared successes include Hono's array suffix behavior. Check both directions when comparing the next change. There is no unconditional coverage gain.

In the [publication-to-hook check](bridge/REPORT.md), all ten active decisions appeared in full on targeted reads in both hosts. Five unrelated controls per host showed no learned entry. One ClickHouse read also displayed an ordinary rule. The bridge used copied records, real pinned file excerpts and 135 simulated native events. An initial Novu fixture expected a missing literal and was excluded before that read. The corrected read used the same file and question with the actual comment in view. These checks show that the instructions can reach a model. They were chosen after seeing the decisions.

Two of those ten active instructions failed the joint grading rule. Hono #4518 gave a corrected example for one text response and the memory generalized that type to other custom responses. Novu #10302 asked for the old schema back. The reason described the change as already reverted without direct evidence. A further human review concern is that the shared #4218/#4279 naming advice uses imperative language for a preference. Both model reviewers accepted it. Keep the limits of that grading visible.

## Review evidence across the whole archive

The wider check covers every archived review-thread candidate with code in these snapshots. The first replay selected the opening comment only. This missed a maintainer reply to the author's question in Novu #9587. The final count uses all 305 single-comment rows and a corrected replay of **all 109** multi-comment rows using the original permission-filtered IDs. The paired source, original anchor, merged region, current region and acted-on flag were compared for every previously matched case.

| Project | Reviews with code | Merged matches before | Merged matches now | Changed before | Changed now |
| --- | ---: | ---: | ---: | ---: | ---: |
| Hono | 96 | 40 | 40 | 19 | 19 |
| Novu | 318 | 147 | 159 | 33 | 43 |

Of 62 cases with a longer neighboring diff, the new matcher found 12 additional alignments. The seven distinct original file blobs passed Git object checks. Eleven new intervals matched the complete-file mapper. For the remaining SQL case in Novu #9927, the complete mapper abstained. The explicit suggested line appeared exactly once in the merge, at the original position, replacing the old line. Two recovered matches did not earn a change signal. There is no inference here that each new match will yield a good rule.

See [region checks](regions/verify.py), [all openings](regions/all-reviews.json), [all longer threads](regions/with-replies.json) and the offline count below. The direct insertion regression test failed before the fix. The final suite includes it.

## Relevance and transfer

The read hook comparison below uses the **prior, fixed ordinary inventory**. It isolates the selector. The same questions ran in Claude Code and Codex native formats and are counted once. The earlier grades were reused only for matching displayed evidence. Both hosts agreed on learned advice.

| Development check | Previous | Revised |
| --- | ---: | ---: |
| Jointly relevant lines on 52 questions | 20 | 20 |
| Jointly unrelated lines | 18 | 10 |
| Split judgments | 2 | 2 |
| Strict tasks with supporting sources | 19 | 19 |
| Same-file positive target | 14/16 | 14/16 |
| Same-file negative target exposed | 9/16 | 5/16 |
| Target on the positive alone | 5/16 | 9/16 |
| InsForge and Paparazzi positive target | 4/5 | 4/5 |
| InsForge and Paparazzi negative target exposed | 2/5 | 1/5 |

The [development comparison](precision/precise3.comparison.json) and [five-pair transfer](precision/final.transfer.json) concern known questions. The [earlier exclusions](../serve-15/REPORT.md) still apply to the 19 strict tasks. There is a contribution echo and an invalid adapter-creation task. This leaves 17 of 51 after discounting both and three genuinely incremental successes on the original historical comparison. Beta 2 had different useful Hono responses. No new head-to-head coding result follows.

A separate [initial test on 12 new pairs](transfer/next/blind/RESULTS.md) caught a useful CORS reminder lost on Hono. The initial candidate went from eight positives to seven. It was rejected. The final [development follow-up](transfer/verified/FOLLOW-UP.md) restored that reminder and removed one unrelated CLI line. It matched the baseline at 8/12 positives, 5/12 negative target exposures and 3/12 clean pairs. Because that failure informed the fix, the final sample is now development data. Two edit controls received no warning in either build. An initial run had three busy events on Novu Codex. The [quiet replay](quiet.log) on 238 native events retained the counts with no errors or disagreements. Simulated events give no guarantee about a live host.

## Exclusions and next decision

The additional [cross-batch preference prototype](recurrence/REPORT.md) did not enter the product. Its matching declarations lost context in two counterexamples. Automatic approval review rejected sending one derived archived gate request to the external subscription service because that specific payload was not authorized. It stayed local. No verdict or improvement is credited. The public-input writer and grading study is separate.

A supportable product description is that MEX can recover a reviewed fix from matching fragments, keep the condition in a personal instruction and wait for a relevant read before showing it. Any broader comparison needs independently selected work with later commits, a task the code still permits, a same-file control and an observed edit or test result. Hold the ordinary inventory constant when isolating the hook. Include the prior six lost source PRs and the two weak active trials as regression cases before changing the writer again. No new Beta 2 outcome comparison or complete Trail Code run was performed. The reserved release evaluation remains untouched.

## Warm hook cost and engineering checks

The [timing harness](timing.py) used the [same private Go fixtures and measurement definitions](../serve-15/overhead/README.md) for both selectors. One serial block ran previous, current, current, previous. Only the selector implementation was swapped. The direct prompt decision and save includes the cache write. Warm read estimates sum batched load and match times. These figures exclude starting a hook, host dispatch and normal indexing. Milliseconds below are medians with the 95th percentile in parentheses. Repeated samples share data and machine load. There is no claim of an overall speedup.

| Working set | Previous prompt | Current prompt | Previous warm read | Current warm read |
| --- | ---: | ---: | ---: | ---: |
| Hono | 2.53 (4.16) | 2.45 (3.94) | 0.37 (0.77) | 0.36 (0.85) |
| Novu | 4.24 (6.93) | 4.14 (7.84) | 0.40 (0.75) | 0.39 (0.59) |
| Synthetic mixed, 724 usable entries | 14.05 (28.18) | 13.82 (20.46) | 0.94 (2.36) | 0.76 (2.36) |

The [raw samples](timing.json) include eight runs. The higher Novu prompt p95 and Hono warm-read p95 are worth watching. These measurements cannot clear a client startup budget.

| Command or check | Result |
| --- | --- |
| `node node_modules/vitest/vitest.mjs run src/learn-deeper/ --maxWorkers=2 --minWorkers=1 --reporter=verbose` with MEX_HOOK_BINARY set to verified.exe and MEX_TEST_REAL_HOOK_BINARY=1 | [973 passed in 70 files](verified-complete.log) |
| From native, `go test -count=1 -p 1 -parallel 1 -timeout 25m ./delivery/...` | [All three packages passed](native-clean.log) |
| From native, `go vet ./delivery/...` | Passed |
| `npm run typecheck` and `npm run build:node` | [Types](final-types.log) and [build](final-build.log) passed |
| `gofmt -l` on the selector and its tests, `git diff --check` in product and on the parity file | Clean apart from Git line-ending notices |

An earlier concurrent native test hit a setup deadline in TestAdviceEffectsNameObservedWorkWithoutRetainingText. It passed three isolated repeats and the serial suite. The initial TypeScript run correctly failed the insertion counterexample before the fix. This was focused engineering verification. A repository-wide release run, a live client test and the sealed evaluation were outside it.

Run the following from this evidence directory for read-only checks. Python assertions must be enabled. [recount.py](recount.py) validates the frozen evidence and reports later changes to the checkout.

```powershell
python -B recount.py
python -B regions/verify.py
node publication/paired.mjs
node --disable-warning=ExperimentalWarning bridge/audit.mjs
```
