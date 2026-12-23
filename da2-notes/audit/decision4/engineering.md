# Preserving the right advice as repositories evolve

[Agent results](review.md) · [Detector](../../join/src/judge/rule-change.ts) · [Regression tests](../../join/src/judge/__tests__/rule-change.test.ts) · [Replay totals](results.json) · [Every original signal with its affected paths](overlap-latest.json).

The existing background reviewer checks recent commit subjects, merge PR titles and branch names for evidence that a policy might need rechecking. A title match is a reason for doubt. It cannot retire or rewrite a rule. A false signal can deprive the next agent of otherwise useful evidence.

### Failure and change

A [Click commit](https://github.com/pallets/click/commit/b90faad1788bc030bb3320938f07c9189f42d7d0) about parameter naming triggered a check on the version decorator policy. It used the project name in its title. It never touched the decorator file. The old detector used every word from the quoted path, so mentioning the project near a change verb was enough. This one commit was in the recent history of six development PRs. Synthetic tests also demonstrated that removing an unrelated option and explicitly declining to remove a dependency could both cast doubt on the wrong rule.

Local commit `233deda6` preserves compound identifiers across branch and code spellings. It uses a path leaf and keeps hyphenated package directories. It recognizes contracted negation and looks for a complete package shorthand near the change verb. Policy, freshness and evaluation stay in the shared engine. No additional model request or synchronous hook call is introduced. The same checks cover branches and commit titles. Adjacent changes, scope, linked sources, human reports, branch changes and other independent checks can still supply separate evidence.

- First implementation reduced the 515 title matches to 159. It dropped the real [short package deprecation](https://github.com/open-telemetry/opentelemetry-python-contrib/commit/7ca24747ccffc23a80165bdba0020540c2a42b9c) and missed group-level evidence. That variant was discarded.
- The final implementation retained the shorthand match and all 21 original matches for removing unreleased GenAI instrumentations. The [Valkey package rename](https://github.com/open-telemetry/opentelemetry-python-contrib/commit/6fef5bc5ad3f5434f09790ae9ed40b9b6fc23fa4) fell from 35 matching rules to four. It no longer challenged the unrelated GenAI package rules.
- The new test commits a trial policy, an unrelated option removal and a negated change before an actual rename. Only the final commit produces the doubt signal. [Expected failures on the old matcher](negRed.err) · [Passing focused checks](finalJudge.out).

### What changed in historical data

The [history collector](titles.mjs) used 467 development PRs with recorded review events from the 15 archived inventories containing MEX entries. No held-out data was used. The review considered up to 32 commits at each PR base, deduplicated by commit within project. Only 11 projects had eligible titles after applying entry creation dates. Some archived entries had been rebuilt after the historical PR dates. That includes OpenSandbox, so this replay cannot explain the badge result. A broad exploratory collection was stopped before completion and replaced with this review-event sample.

We compared the [previous matches](hits-before.json) with the [final matches](hits-latest.json) on 135,533 eligible rule and title pairs from 5,473 distinct commits. All 249 final matches were present among the original 515. For the 61 distinct commits triggering an original match, we inspected paths changed against the first parent with renames expanded, using [Git paths](paths.mjs) and the [product glob implementation](overlap.ts).

| Relationship to the original rule scope | Kept | Removed |
|---|---:|---:|
| No changed path in declared scope | 111 | 211 |
| At least one changed path in declared scope | 47 | 22 |
| Repository-wide rule | 91 | 33 |
| Total | 249 | 266 |

The 22 removed in-scope cases involve seven policies. Two concerned an InsForge deployment guide and placement of database operations. Twenty involved broad instrumentation conventions, including suppression, registration, package dependencies, attribute proposals and token counting, when individual integrations changed. None of the titles by itself clearly reversed one of those conventions. Scope overlap alone cannot decide whether a policy changed, and general migration titles outside scope can still be relevant. **The 266 removed matches are not 266 verified errors.** In particular this can miss a change described only with a parent directory or an unfamiliar abbreviation. The 33 repository-wide removals and 22 in-scope removals are worth future blind review.

Grouping by rule and PR leaves 677 with at least one title signal and [400 with none remaining](removed.json). Repetitions across overlapping histories account for the larger totals. This exercise omits later human verification dates, production limits on each scan, other reasons for doubt and subsequent delivery. No credit was assigned to the edit scores or older objection grades for this change.

### Verification and limits

The nine judge test files originally gave [205 passes, one failure and two skips](fullJudge.out). The failure also occurred with the [previous implementation](priorAdvice.err). A simulated delivery in the test used a manually built unversioned hash while the native store includes a version. Commit `515ab663` reads an actual held verdict in an isolated store and keeps the before/after assertions. [Both affected suites](finalJudge.out) passed 40 tests with one platform skip. The other seven suites passed in the broader run and were unchanged. TypeScript and the [Node package build and matcher replay](pack.out) passed. This pass did not repeat the full product suite or change the Windows hook startup path. The preceding Windows timing failure remains open. Both commits are local to `da2/verify-delivery` in [join](../../join).

### Recheck saved sessions without launching model clients

Run in this private directory with the adjacent archives in place. Windows Python must decode the submitted JSON as UTF-8. [Reverification output](verify.out).

~~~powershell
$env:PYTHONUTF8='1'
python -B grade.py self
node cases.mjs
node --permission --allow-fs-read=. --allow-fs-read=../decision3 render.mjs
node assemble.mjs
node experiment.mjs score screen
node experiment.mjs score test
node repeat.mjs score follow
node results.mjs
~~~

To replay the updated matcher, run the following from the same private directory.

~~~powershell
Set-Location ../../join
$env:RUNLABEL='latest'
node node_modules/vite-node/vite-node.mjs ../audit/decision4/detect.ts
node node_modules/vite-node/vite-node.mjs ../audit/decision4/overlap.ts
~~~
