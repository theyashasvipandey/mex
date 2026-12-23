# How often did the advice change a correct edit?

Local engineering evaluation, 16 December 2026. [Integration checkout](C:/mex-test-tmp/da2/join) on `da2/verify-delivery` at `d13c12fe2980aeb60870bc7c3fad9aaa730f9fc3` plus [local files](sources.json). Version 38 denotes the learning pipeline. The [previous evaluation](../advance-15/REPORT.md) covers version 37.

**Keep v38 in the integration checkout.** It recovered two moved Hono decisions, prevented one observed bad Novu edit, and cut the number of false reminders on new questions in half while holding useful hits steady. The clearest coding gain comes from an existing MEX instruction that both models applied correctly. Production startup, folder coverage, inference cost and transfer to unseen work remain open.

## Code restoration

Each model restored ten masked TypeScript spans, five per repository. The [matched repeat](edits/confirm.json) used all ten in the same order with the same key per task within a model. Only the advisory array changed. A success requires the entire reassembled file to parse and reproduce the original TypeScript syntax tree. Variations in spacing or string delimiters can pass. A plausible alternative implementation can fail. All returned responses were scored, including positions where the hook stayed silent.

| Matched repeat | Claude Sonnet 5.5 | GPT-6.2 Sol | Correct answers | Positions correct for both models |
| --- | ---: | ---: | ---: | ---: |
| No memory | 7/10 | 8/10 | 15/20 | 7/10 |
| Beta 2 inventory | 6/10 | 7/10 | 13/20 | 5/10 |
| MEX v38 | 10/10 | 9/10 | **19/20** | **9/10** |

Against Beta 2, six answers improved and 14 tied. Against plain, four improved and 16 tied. No answer moved from correct to incorrect in this pass. All three predeclared conditions in [the repeat protocol](edits/confirm.json) were met. There are ten distinct decisions. The two models and the repeated passes share those decisions. Do not pool them as independent samples.

| Initial pass | Claude | GPT | Total | Same-file controls |
| --- | ---: | ---: | ---: | ---: |
| Plain | 8/10 | 8/10 | 16/20 | 20/20 |
| Beta 2 inventory | 7/10 | 7/10 | 14/20 | 20/20 |
| v37 | 9/10 | 9/10 | 18/20 | 20/20 |
| v38 | 10/10 | 9/10 | 19/20 | 20/20 |

The initial [plan](edits/PLAN.md) reused identical inputs, including when a reminder was absent. Changed requests had different batch contexts. The repeat used six fresh calls, three per model, and no new tasks. It omitted v37 and controls. Both passes used first answers from isolated signed-in clients without tools. Selected tasks included two suspected conflicts and were used during development. This is a controlled reconstruction check. There were no live agent sessions editing the projects, no execution of generated code and no external project test runs.

### What the reminders explain

- **Approval ledger.** On Novu #12926 both models reversed the two identifiers with plain and Beta 2 input. Both got the order right with MEX on each pass. Substituting the test fixture into the returned template gives `human:hi_1:conv-2:request` and `human:hi_1:conv-2:response`. Both match [independent expectations in Novu](../serve-15/reads/inputs/novu/tree/apps/api/src/app/agents/conversation-runtime/conversation/conversation-activity-ledger.spec.ts#L858). The instruction already worked in v37.
- **Storage field.** In the initial pass Claude correctly supplied `_agentId` unaided, changed it to `agentId` under v37 and returned to the correct spelling after v38 withheld the misleading advice. The [entity](../serve-15/reads/inputs/novu/tree/libs/dal/src/repositories/job/job.entity.ts) declares the underscored field. This is the observed incremental improvement over v37.
- **Column default.** Claude put the default inside `CHString` in the matched plain and Beta 2 cases. Both MEX answers used the second argument of `CHLowCardinality`.
- **Silent positions.** On the six tasks where current advice appeared, correct answers were 12/12 for v38, 9/12 for plain and 7/12 for Beta 2. On the other four they were 7/8, 6/8 and 6/8. The extra correct Claude answer on the required topic identifier cannot be credited to direct advice. GPT still chose `identifier?: string` after Novu #9694 made it required. Batch effects and sampling remain possible throughout.

### Inputs and comparators

Hono was pinned to `aa9467bcdbb4fc82e2b94c12d6d7cf2692c432d6` and Novu to `4d06a8910cad65b0bcdabc197da9d216fafc25b8`. The model received the [masked excerpt](edits/cases.json), task, relative path and the visible Claude Code post-read advice after removal of trailing receipt metadata. Both models saw the same host treatment. The intact checkout was available for native validation. The Beta 2 treatment uses 34 Hono and 56 Novu historical entries on the current hook. The prior runs had evidence gaps. Its [checks](beta/qa.cjs) preserve the original notes, proofs and 172 URL states. Inventory age, coverage and publication differ. This isolates the advice from these inventories, with no comparison to the original Beta 2 client.

| Actual native lines on 20 masked reads | Ten targets | Ten controls |
| --- | ---: | ---: |
| Beta 2 inventory, Claude Code | 25 | 26 |
| v37, Claude Code | 8 | 5 |
| v37, Codex | 0 | 0 |
| v38, each host | 6 | 1 |

The old Codex adapter missed the sliced PowerShell read entirely. Counting those zeros as good selectivity would be misleading. The corrected hosts agreed on every learned line. The Beta 2 replay had three startup warnings and no lost reads. The v38 masked and targeted replay had no hook errors. The two preliminary setups in `edits/run1` and `edits/run2` were excluded for missing proof rows and an inventory check failure, respectively. The scored runs used verified original proofs and checked proposed states.

A deliberately favorable reference selection supplied a same-subject finding from the [pinned Trail Code component](https://github.com/trailhq/Trail-Code/blob/8d589dd374a45d8292919ba81d34c08ca1656ca8/src/notes/pr-reviews.ts#L289-L371) on five eligible tasks only. The initial pass **tied 9/10** on those same tasks. Reference scores were 4/5 Claude and 5/5 GPT. MEX scored 5/5 and 4/5. Findings were selected by PR without Trail Code retrieval or host delivery. There is no end-to-end Trail Code result.

## From a review to an instruction

The [review audit](recent/REPORT.md) checked the words of the review against the merged and pinned code. Two findings that cleared both earlier reviewers still conflicted with the code. Factual agreement with a review alone cannot prove that the requested change landed.

- New jobs run the [path resolver](../../join/src/learn-deeper/recent-paths.ts) and [grounding checks](../../join/src/learn-deeper/recent-grounding.ts). Existing jobs retain their versioned behavior. The merge commit from the forge stays local. All 12 archived MEX writer prompts matched byte for byte in the [publication replay](publication/final.mjs). No writer was rerun.
- A missing exact file can follow a unique Git rename at 80% similarity or higher, or two substantial added lines that are unique at both the merge and the pin and preserve their spacing in a newly introduced file. The merge must be an ancestor. The resolver has six seconds and 16 local Git calls in total, each capped at two seconds and 512 KiB. There is no widening to a directory. Citations keep their original links, review identities and quotations. Ambiguity or unavailable history leaves the proposed move unproven.
- Hono #4649 followed a Git R085 move to `adapters/netlify/src/conninfo.ts`. Hono #4314 followed a unique signature and fallback to `src/client/fetch-result-please.ts`. Both are active and reached both hosts. Novu #9578 still lacks a supported destination.
- The pipeline withheld an example treated as a general policy (#4518), an unresolved query-string objection (#9430) and a conflicting field name (#12139). It marked a naming preference (#4218 and #4279) and removed an unsupported claim of a past reversal (#10302). These checks recognize limited English forms and selected declaration patterns. Other phrasings, multiple declarations, a later reversal or an unrelated edit can defeat them.
- With the earlier ordinary inventory in place, jointly accepted active decisions moved from **8/10 to 8/9**. Seven identical cards reused prior grades. Both reviewers regraded the other two. The naming preference passed. On #10302 one reviewer questioned durability and the other questioned the suggested reader-side fix. That disputed item still reaches the agent.
- Across [17 targeted checks](edits/probes.json) on each host, all nine complete instructions were observed, the three withheld ones stayed out, and all five unrelated-file controls stayed silent. There were four additional ordinary lines across the targeted checks. Delivery on a designed read is a reachability check, independent of correctness.

## Which reminders reached the right question?

The native hook separates the requested decision from surrounding setup and handles singular and plural terms. The additional deferral is limited to personal review trials on exact files. It changes no permission or edit policy. The [PowerShell reader](../../join/native/internal/shellparse/shell.go) recognizes a literal `Get-Content` piped to `Select-Object` with bounded `-Skip` and `-First` in either order. Unknown switches, additional commands and dynamic expressions are excluded.

For a paired test, a positive needs the complete relevant instruction. A false alarm means that same target appeared on the deliberately unrelated question about the same file. A clean pair requires a hit and absence of that target on the other question. Both host replays agreed, so each question counts once.

| Scope | Hits before → after | False alarms | Clean pairs |
| --- | ---: | ---: | ---: |
| [Ten new locked pairs](fresh/README-fresh.md), final binary | 6 → 6 | 6 → 3 | 0 → 3 |
| [16 familiar pairs](selector/verified-comparison.json), isolated selector | 14 → 14 | 5 → 4 | 9 → 10 |
| 12 other familiar pairs, isolated selector | 8 → 9 | 5 → 2 | 3 → 7 |
| Five InsForge and Paparazzi pairs, isolated selector | 4 → 4 | 1 → 1 | — |

**New questions.** A single evaluator assigned the questions and labels before running the binaries. All ten were tied to distinct subsequent changes, nine in Novu and one in Hono. Both prompts in a pair used identical read bytes. The [line-by-line comparison](fresh/integrated/comparison.md) shows the three false alarms removed on JWT media type, Slack buffering and Sendblue text precedence. The final binary matched every learned line. Useful hits were 3/3 for exact-file decisions and 3/7 for folder decisions. Seven other off-target lines remained. Only two clean pairs had complete silence on the negative. Four negatives in all had no advice, up from two. Total lines fell from 19 to 16, and reported receipt token estimates from 1,322 to 1,113 per host (−15.8%). Five hits already had strong clues in the file window. These are synthetic questions in known projects, separate from the restoration study.

**Earlier questions.** On 52 familiar questions, the isolated selector kept all 20 jointly relevant lines, reduced jointly unrelated lines from 10 to eight and retained two split decisions. The stricter 19/52 result still requires the exclusions in the [earlier analysis](../advance-15/REPORT.md). The selector-only comparison precedes the final deferral and parser changes. A [separate development check](decision-focus/final.json) suppressed four unrelated reminders, retained the ten targeted instructions and four relevant reads, and left the 30 edit checks unchanged. One suppression overlaps the later #9430 withholding. The gains cannot be added together.

### Why those four folder decisions were missed

Both archived hosts have the same saved focus choices. The following diagnoses use those bytes, the recorded reads, the file index and [eligibility code](../../join/native/delivery/moments.go#L523). They reconstruct the gates from source, without branch-level instrumentation. Each path matched a folder glob. None had a budget-denial receipt.

| Novu subject | First obstacle | Effect of the prompt |
| --- | --- | --- |
| #13495 segmented fields | The ordinary file match passed. Two shared terms occurred apart, and a “without changing” clause removed the action evidence. | [The weak-pair check](../../join/native/delivery/task_read.go#L253) deferred this rule. |
| #12933 package runner | 4,589 files exceeded the [broad-scope cutoff](../../join/native/delivery/entries/broad.go#L43) of 3,180. The manifest contents did not count, and the path supplied no relevant pair. | The request named the subject. [The focus hint](../../join/native/delivery/task_read.go#L589) cannot bypass the broad check. |
| #9804 structured warning | 3,999 files exceeded the cutoff. The placeholder in `this.logger.<level>` was outside the supported symbol syntax, and no relevant connected pair matched. | Same broad check. Both broad cases also lacked the required scoped pair. |
| #11728 short sidebar title | The [scoped read](../../join/native/delivery/moments.go#L794) excludes documentation content. The MDX window contained `sidebarTitle`. | Ordinary read, no override. |

For a future comparison, separately count scope, file evidence, task deferral, packing, and visible output. Test a general rule for corroboration between the requested action and the actual read on fresh files. Include counterexamples where the action is a precondition, an example in prose, or explicitly excluded. Avoid turning a broad prompt match into authority to deliver across an entire directory. The ten pairs above are now examined development cases.

## Cost, latency and failures

The paired requests used 8,962 UTF-8 bytes plain, 14,353 with the historical inventory and 10,323 with v38, excluding the common system instructions and provider wrappers. The advisory overhead dropped from 5,391 to 1,361 bytes (−74.8%). The two clients count tokens differently. Each cell below is reported input including cache reads and creation where applicable, then output, for one ten-task request. Sampling, reasoning and client overhead vary. Six calls cannot establish a provider speed or price advantage.

| Client | Plain | Beta 2 | Current |
| --- | ---: | ---: | ---: |
| Claude | 4,752 / 1,227 | 6,662 / 1,039 | 5,216 / 1,411 |
| GPT | 7,606 / 2,302 | 8,821 / 2,538 | 7,931 / 765 |

[Warm Windows benchmark](timing.json) in milliseconds, median / p95. One serial block ran previous, current, current, previous, with two harnesses per run. The prompt measurement includes preparation and cache save. The read figure estimates load plus application from batches. Process startup and ordinary hook work are excluded.

| Inventory | Earlier save | Current save | Earlier read | Current read |
| --- | ---: | ---: | ---: | ---: |
| Hono | 2.14 / 3.48 | 2.15 / 3.41 | 0.306 / 0.678 | 0.327 / 0.676 |
| Novu | 3.82 / 5.24 | 3.70 / 5.57 | 0.320 / 0.562 | 0.324 / 0.502 |
| Mixed ×4 | 13.30 / 16.71 | 12.99 / 17.22 | 0.637 / 1.672 | 0.629 / 1.605 |

Novu and mixed save p95 rose in this block. Median warm reads moved in both directions. The [current replay](fresh/current/equivalence.md) had two Novu Claude Code SessionStart deadlines under load. One concerned a lever and the other a record commit. One visible header became `start-unrecorded`. Against the preceding integrated build, 179/180 normalized responses matched and all learned text matched. The [isolated repeat](fresh/retry1/equivalence.json) matched 90/90 with zero diagnostics. The original failures stand. This gives no clearance for the separate Windows startup release gate.

## Prior metrics kept in view

| Earlier evidence | Comparator | MEX | Limitation |
| --- | ---: | ---: | --- |
| [Ordinary rules accepted in Hono and Novu](../preserve-15/REPORT.md) | Beta 2 34/79 | v35 142/168 | Historical grades and different inventories |
| Same report, fixed evidence across four archives | Beta 2 79/120 | v35 170/190 | 882 observations, different retained subsets |
| [Reviews aligned with merged code](../advance-15/REPORT.md) | 187/414 | v37 199/414 | Inferred changes rose from 52 to 62, all gains in Novu |
| [Jointly accepted writer findings](../advance-15/study/README.md) | Prior MEX 15/31, reference 16/40 | v37 17/24 | The two additional batches tied at six accepted per arm |
| Writer tokens, same study | Reference 105,375 | v37 133,166 | MEX used 26.4% more |

These are earlier results, never added to the current denominator. The review comparison used 132 public merged PRs and 312 inline comments from a MEX-selected archive. Selection, transport and schema handling differed. A higher accepted fraction can hide missed advice. The earlier selective writer lost six previously successful source PRs and gained nine. On Hono the reference still had one more accepted finding. The previous historical coding comparison had three incremental successes per side after exclusions. The new reconstruction probe does not supersede that result.

## Verification and reproduction

- [986/986 Learn Deeper tests across 72 files](all.log) with the real native binary. [Shell parser and three delivery packages](native.log) passed serially. Go vet, [type checking](types.log), [Node build](build.log), gofmt and Git whitespace checks passed. These are focused checks, short of the full repository release suite.
- [Source hashes and evidence](sources.json) describe uncommitted work, including files carried over from v37. The SHA-256 of [current.exe](current.exe) is `f621a3f65bd73b0393cb5d935bab9571a86d49961df480ed9d7ef4c04d5492f9`.
- From this directory, run the following read-only checks with Node 24, the installed integration dependencies, Python assertions enabled and the adjacent audit directories in place. The Node score commands reparse returned snippets and reuse the local response receipts. They make no new model calls.

```powershell
python -B recount.py
node edits/solve.mjs score run3 8ea648930aad76a2cac6e5cbe411a8d675b467bcad10423224e472298b6baabc
node edits/solve.mjs score run4 de47add59f3112b518501dcfe68b7559d04e00524574979ae26352700707bb5e
node edits/solve.mjs score run5 3f2fb26559af515292ae05a9f63543e96154627d507fe3a488d0990bd91a73de
node edits/confirm.mjs score e96ee622b35a0b9a93b51de7effaf6ee1af87886221fc65a764c41f4c39af90b
node publication/recheck.mjs score 11c257b50c5a8072fcdf9a5b1e8da39324c037f9944cab30a4aeb6df8b2a033b
```

Run the following from the integration checkout to repeat the focused checks.

```powershell
$env:MEX_HOOK_BINARY = 'C:/mex-test-tmp/da2/audit/impact-15/current.exe'
$env:MEX_TEST_REAL_HOOK_BINARY = '1'
node node_modules/vitest/vitest.mjs run src/learn-deeper/ --maxWorkers=2 --minWorkers=1 --reporter=verbose
npm run typecheck
npm run build:node
Set-Location native
go test -buildvcs=false -count=1 -p 1 -parallel 1 -timeout 25m ./internal/shellparse ./delivery/...
go vet ./delivery/... ./internal/shellparse
```
