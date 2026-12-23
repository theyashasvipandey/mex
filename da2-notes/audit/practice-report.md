# Paired offline practice replay

## Frozen repeat on 14 December, 07:09 IST

**Lower total hook cost reproduced. Improved objection coverage did not.** The frozen repeat on 1ccaa339 used the same 23 selected PRs as the 301c7e39 experiment. Twenty pairs from 14 repositories were usable. InsForge 1677 lacked a local Git object and both Solace Nisshi PRs contained project agent configuration. All three stayed excluded. No substitutions. See [the paired results](paired-922b09315c.json), [review](review-922b09315c.json) and [build hashes](../scratch/join/build7-sha.txt).

| Measure | d8f90b4e | 1ccaa339 |
|---|---:|---:|
| Estimated hook tokens | 12,477 | 10,009 |
| Modeled file tokens | 9,561 | 8,567 |
| Complete learned bodies before edits | 10 | 41 |
| Complete learned bodies at edit or later | 56 | 40 |
| Clean early matches under Claude | 0/18 | 0/18 |
| Clean early matches under Codex | 0/18 | 0/18 |
| Early texts flagged wrong by Claude | 1 | 1 |
| Early texts flagged wrong by Codex | 2 | 5 |
| Early texts with incomplete harm grades per grader | 0 | 12 |
| Missing visible pairs per grader | 0 | 25 |

The savings were 2,468 hook tokens (19.8%), or 123.4 per task. The descriptive 95% interval from resampling repositories was about 36 to 235 fewer tokens per task. Neither uncertainty about grading nor bias in task selection is included. The earlier run saved 16.3%. The two trials reuse PRs, so do not pool them. Neither run tested agent behavior or cost of new learning. One candidate match was late, eight objections had no covering rule in a fully graded inventory and nine had incomplete evidence under each grader. Keep all three additional wrong grades from Codex. The disagreement analysis below still applies.

### Where the tokens went

| Hook stage | d8f90b4e | 1ccaa339 |
|---|---:|---:|
| Start | 4,709 | 2,500 |
| Prompt | 342 | 342 |
| Read | 813 | 2,282 |
| Edit | 541 | 1,458 |
| Commit | 4,064 | 1,249 |
| Stop | 2,008 | 2,178 |

Earlier complete text has a cost. Read and edit messages grew by 2,386 tokens combined. The reduction came from start and commit. The hook totals include non-learned content. A lower total alone cannot show that advice was more relevant.

Run `node audit/repeat.mjs 0615e99e11 922b09315c` from da2. It checks the unchanged baseline build, pairs and exclusions, Git inputs, entry digests, file metadata and call order. It decodes raw output again and reconciles every per-task hook total. With randomized 24-hex MEX envelope IDs normalized, the baseline changed 14 of 545 responses on 9 tasks. The candidate changed zero responses on the 545 calls. See [comparison](../scratch/join/repeat10.log). Both revisions of the candidate returned the same measured costs and classifications. No causal explanation for baseline variability follows from two runs.

The subsequent 26224746 change affects the TypeScript learner and its tests. Its native tree is identical to 1ccaa339. Replay uses previously stored entries, so the exercise does not establish the learning effect of the permission change. No held-out answers were used.

## Five selected PRs

All ten arms completed. Across ten objections both graders found two more early matches, all on one PR. The candidate sent 72% more hook text overall. The grade cache lacks 34 visible pairs per grader, five early rule assessments per grader are incomplete, and Codex flags four additional wrong early texts. This sample supports keeping the two productive Devicon rules while reducing irrelevant advice before expanding tests.

| Measure | Integration | Candidate |
|---|---:|---:|
| Complete learned bodies before edits | 6 | 50 |
| Complete bodies at edit or later | 20 | 54 |
| Estimated hook tokens | 3,813 | 6,576 |
| Estimated modeled file tokens | 2,235 | 2,235 |
| Early matching objections, either grader | 1 | 3 |
| Early matching objections with clean grades, Claude | 0 | 2 |
| Early matching objections with clean grades, Codex | 0 | 3 |
| Wrong early texts per PR summed across five PRs, Claude | 2 | 2 |
| Wrong early texts per PR summed across five PRs, Codex | 4 | 8 |

For a clean match, the grader must confirm coverage, explicitly grade general wrongness as zero, and record no contradiction with any objection in the PR. Only Devicon 2730 produced early matches. The integration match on DEV33 came from advice both graders also flagged wrong. The candidate added useful alias and single-path SVG rules. Codex gave the latter credit for DEV33 too. Devicon 2718 had a Codex match at commit only. This cold integration replay also missed a startup message from the older sequence of warm sessions.

The candidate offered two custom-engine Android release commands upon reading a settings screen in BlueBubbles 3045. Codex flagged both, as well as two rules shown while reading docs/faqs.md in Click 3820. Claude did not flag them. Devicon icon advice appeared on a requirements.txt read. The sample was chosen after reviewing the historical practice data. It does not support a release claim.

Run `node audit/review.mjs smoke1 docs1 icons1 blue1` to regenerate review-b60285bb18.json from the saved raw replies. The grader columns give early matches, clean early matches, late matches and missing visible pairs in that order.

## Pilot result

Both builds completed all ten Claude Code hook calls for Click PR 3627. The candidate exposed substantially more advice. Neither grader could verify coverage of the one review objection, CLK21. Each lacked grades for nine visible candidate pairs. This is a diagnostic on one preselected PR with incomplete grading. It gives no evidence of a behavioral improvement.

| Measure | Integration | Candidate |
|---|---:|---:|
| Complete learned bodies before editing | 2 | 13 |
| Different text before editing | 0 | 1 |
| Complete bodies at edit or later | 3 | 13 |
| Pointers | 1 | 0 |
| Estimated hook tokens | 678 | 1,709 |
| Estimated modeled file tokens | 477 | 477 |
| Hook elapsed ms across ten calls | 3,102 | 3,059 |
| Denied proposals | 0 | 0 |
| Objections with verified early matches, either grader | 0 | 0 |

The candidate returned 14 learned lines on the first read of src/click/shell_completion.py, five more at edit and eight at commit. The integration build returned two complete learned lines and a pointer on read and three complete lines at commit. Both sent a Stop reminder. The pilot's first summary omitted its 92 estimated tokens per arm. The figures above use the corrected raw-channel reconstruction in review-02c2a43e3e.json. Each grader had two candidate early texts without a complete wrongness assessment. No known early wrong flags were present.

## Reproduce with a fresh tag

Run in the da2 directory with Node 24 and an already-built CLI and hook. A tag can only be used once. Paths are relative to da2 by default. All outputs stay under audit. The following commands reproduce the cases selected in practice-plan.md with new tags.

```powershell
node --test audit/evidence.test.mjs audit/practice.test.mjs
node --experimental-transform-types audit/practice.mjs --set v5 --kit click --prs 3627 --product join --hook scratch/join/candidate.exe --tag smoke2
node --experimental-transform-types audit/practice.mjs --set v5 --kit click --prs 3820 --product join --hook scratch/join/candidate.exe --tag docs2
node --experimental-transform-types audit/practice.mjs --set dev --kit devicon --prs 2718,2730 --product join --hook scratch/join/candidate.exe --tag icons2
node --experimental-transform-types audit/practice.mjs --set dev --kit bluebubbles --prs 3045 --product join --hook scratch/join/candidate.exe --tag blue2
node audit/review.mjs smoke2 docs2 icons2 blue2
```

Use `node audit/review.mjs smoke1` to check just the saved pilot. Source-of-truth hook replies are in practice/smoke1/<PR>-<arm>/calls.jsonl. Trace files include the event order, target, timing, return code, stdout, stderr, channel, decision, entry and hook fingerprints, and current kit cache diagnostics. Review reconstructs the channel decisions from stdout and fails on mixed builds, malformed data or incomplete pairs. A successful process exit means the diagnostic completed. Missing grades stay explicit in each report.

## Scope and limitations

- Only dev and v5 practice PRs named on the command line run. Each build starts from a fresh local repository, private index, copied seed database and product-serialized entries. No Git worktrees or remote configuration are used. Each repo reads local Git objects via alternates and disables lazy fetching. Missing objects fail that arm. No source fixture, project settings, original replay or shared Git store is written.
- Setup is piped with isolated user, agent and MEX directories. Model services, background setup agents and telemetry stay off. An explicit index, stage and rules refresh run before replay. Source-link timestamps use the same three-day assumption as the v2 harness. All 47 pilot entries were installed in each arm. Neither needed a synthetic missing-link row. New sessions cannot inherit previous sessions' delivery claims or history.
- This fixed sequence reads existing files before proposed edits, stages the known change locally and sends a commit proposal without running it. A denied proposal is recorded. Further events reflect the historical change and remain hypothetical. A Stop or commit message cannot earn early credit. Person-only system messages remain in the raw log and are excluded from agent text. The file model stays separate.
- Timing includes process startup under varying machine load. CliSha fingerprints the CLI entry script only. The source revision is recorded at run time, so keep both builds frozen during a comparison. The native binary SHA directly fingerprints the executable that ran.
- Integration revision d8f90b4e6d59a8a1f32c940271bfb70be601350b used binary ab3a3d7674a1a4faf5021bd0bc8435d7a3c8df6905b14ab4dc83f49e7df7f946. Candidate revision 0f7e29946369c553b856863b31fc6ff7bbd3e6fb used binary 38a2cdf85632ad7596768302a98c4010e29924d949a3a65040decfc40ea50984. Both replay arms read entries 1c593ad35b613e17ef02895805b6194e4a4e450aec593e7b49451f6e355fbd69.

## Recheck with connected terms and bounded hand-in

Two reports, review-fbf7cf47cc.json for BlueBubbles and review-d89112c065.json for Click and Devicon. All five pairs used identical hook and CLI bytes per arm. The recorded checkout changed from 3c950349 to 352f2336, so the combined revision check correctly rejected pooling. The following sums are diagnostic only.

| Measure across five PRs | Integration | Candidate |
|---|---:|---:|
| Estimated hook tokens | 3,500 | 3,558 |
| Modeled file tokens | 2,235 | 2,235 |
| Early / later full learned bodies | 8 / 17 | 25 / 25 |
| Clean early objections by Claude / Codex | 2 / 3 | 2 / 3 |
| Wrong early texts by Claude / Codex | 2 / 4 | 2 / 7 |
| Missing visible pairs per grader | 0 | 9 |

The baseline now delivered useful Devicon advice that had previously been replaced by startup corrections. A cached grade alone cannot distinguish an absent message from a late or withdrawn one. Timing and correction behavior vary even on unchanged binaries. The candidate still exposed seven trial rules on one documentation read. The next preselected comparison holds source revision and both executable hashes constant and tests bounding unconfirmed trial text plus checking broad language globs. No development replay is a held-out result.

## Five-pair rerun at 898a0cf8

[Observed replies](review-ac2b3b5e7f.json) and [paired totals](paired-ac2b3b5e7f.json) cover five complete comparisons with ten human objections. Development data only. The observations come from the Claude hook. The two graders were cached. Neither agent performed the tasks in this run.

| Measurement | d8f90b4e | 898a0cf8 |
|---|---:|---:|
| Estimated hook tokens | 3,811 | 3,552 |
| Modeled rule file tokens | 2,235 | 2,235 |
| Clean early matches under Claude and Codex | 0 and 0 | 2 and 3 |
| Wrong early texts under Claude and Codex | 2 and 4 | 2 and 5 |

One Devicon task accounts for all additional early matches. Two ungraded outcomes and nine missing visible pairs per grader limit interpretation. The same control build varied across repetitions. The reduction of 259 estimated hook tokens is descriptive. These data cannot show a general improvement in accuracy, speed or behavior. There is a separate test on a wider sample selected by hash in [the manifest](cohort.json).

## Preselected sample at 301c7e39

The [raw-channel review](review-0615e99e11.json) and [paired results](paired-0615e99e11.json) cover 20 of 23 planned development tasks, 14 of 15 repositories and 18 of 19 human objections. Both arms of InsForge 1677 lacked the same Git object. Both arms of Solace Nisshi 1241 and 715 skipped an existing agent configuration. No replacements. The manifest also lists nine earlier selection omissions. The baseline was d8f90b4e. No v6 repository or grade was consulted.

| Measure | Integration | Candidate |
|---|---:|---:|
| Estimated hook tokens | 11,955 | 10,009 |
| Modeled file tokens | 9,561 | 8,567 |
| Full learned bodies before any edit | 7 | 41 |
| Full learned bodies first counted in later stages (occurrences) | 52 | 40 |
| Clean early objections under both graders | 0 | 0 |
| Early texts flagged wrong by Claude | 1 | 1 |
| Early texts flagged wrong by Codex | 2 | 5 |
| Early texts with incomplete harm grades per grader | 0 | 12 |
| Missing visible pairs per grader | 0 | 25 |

The candidate used 1,946 fewer estimated hook tokens (16.3%). The descriptive 95% interval for the paired change is about −194 to −18 tokens per task when resampling whole repositories. Leaving out any one repo keeps the sign negative. The mix changed. The agent would see more complete learned instructions earlier. This does not establish better decisions. The number of missing grades also increased. The descriptive interval for additional wrong texts per task under Codex includes zero. A zero count for clean matches with many unknowns is inconclusive.

### The misses

Both graders identified eight candidate objections with fully graded inventories and no covering entry. Nine others have incomplete evidence, and one has a late match. Nine unknowns do not imply nine extraction failures. See the event table and references to the paired traces in the JSON.

For DEV88, Devicon PR 2785, the candidate had an optimization reminder in the full response at sequence 13 after writing the line SVG. The file in the human objection, the original SVG, first appeared as a pending write at sequence 17. The reminder was too late for the first edit in the PR, but preceded the named file. The original metric stays unchanged. The second rule about supplying a plain variant was absent. This case merits a separate, preregistered file-level timing measure in a future run.

For CLK64, Click PR 3697, Codex identified a changelog rule. It appeared at commit on the baseline and never appeared on the candidate. The author was discussing test file renames in a broader release PR. A general test-only exemption does not establish that the entire PR needs no changelog. A separate [source review](../scratch/join/retired/truth6.md) found a counterexample in later Click history. Earlier delivery alone would not resolve scope.

### The three additional warnings under Codex

Each warning was a generic truth grade. Neither grader flagged a task-specific conflict for these three. Claude marked all three as valid. On the Click 3697 base 5aa8ac43, docs/contributing.md explicitly prescribes an 80-character Markdown wrap. Another recommendation to target stable for documentation fixes has a matching maintainer quote. The parent CI files name both branches but do not independently establish the policy. On the SQLFluff 8187 base 3f105a2b, docs/source/guides/contributing/dialect.rst explicitly endorses validating parser fixtures with the engine or an equivalent CLI. Its PostgreSQL example is poorly targeted to a SparkSQL task. Preserve all three flags. Source support, current applicability and relevance need separate review.

The [26 coverage cards](blind-41772691c81e28a98922734c/coverage.json) and [28 factual review cards](blind-41772691c81e28a98922734c/truth.json) contain visible disagreements or missing grades. The former include many unrelated instructions. Testing a change to bias this sample in either direction would undermine its diagnostic value. No grades have been overwritten. The final candidate after the experiment adds transaction recovery and opt-in learning checks. The measured numbers belong to 301c7e39.
