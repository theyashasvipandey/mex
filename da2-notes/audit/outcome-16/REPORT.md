# Can a review prevent the next mistake?

Private engineering report, 16 December 2026. [Integration checkout](C:/mex-test-tmp/da2/join), branch `da2/verify-delivery`, base `d13c12fe2980aeb60870bc7c3fad9aaa730f9fc3` plus the [working tree manifest](sources.json). The learning pipeline remains at v38. This change is in native delivery and startup. The [previous study](../impact-15/REPORT.md) reconstructed missing snippets. These new tasks ask for working edits against the original files before the fixes.

**Decision.** Retain the targeted delivery and startup changes in integration. On seven historical tasks, the hook delivered the relevant instruction in five cases, up from one. The number of successful repairs stayed flat. The eight separate transfer pairs give no evidence yet of a general retrieval gain. Keep the deployment and comparative marketing decisions open.

## What we actually built

- [Task selection](../../join/native/delivery/task_read.go) distinguishes an explicitly named component from a location, with two independently shared topic terms. A trailing exclusion can contain a qualified symbol or filename. A request to leave a subject unchanged is treated as an exclusion.
- [File evidence](../../join/native/delivery/read_evidence.go) can corroborate a personal, folder-scoped instruction with actual front matter, the scripts table in a package manifest, or a method family with a common receiver and a matching purpose. The [tool view](../../join/native/delivery/moments.go) distinguishes reads starting at the beginning from slices and tails. The existing focus file stores one decision byte per note alongside an integrity digest. No new model call, inference provider, permission, message at prompt time or saved prompt text was added.
- [Startup](../../join/native/delivery/controller.go) commits an ordinary new epoch and its briefing receipts together. [The nudge callback](../../join/native/internal/hook/levers.go) skips saving a blank state on a new session. The existing budgets still apply. When a working-set choice exists the lifecycle operation runs first so the committed off switch can be restored before selecting content.
- The [negative tests](../../join/native/delivery/read_evidence_test.go) include unrelated intents, wrong fields, dependencies without scripts, other receivers, examples read from the middle, mixed scopes and tails. The [startup tests](../../join/native/delivery/startup_commit_test.go) cover transaction counts and rollback. A [separate regression](../../join/native/delivery/startup_gate_test.go) recreates a missing off marker. Before the fix a valid folder briefing could disappear even though a start receipt existed.

## Historical repairs

Seven real public changes, each solved by Claude Sonnet 5.5 and GPT-6.2 Sol. The original files pass **24 of 48** behavior and data checks. Each original fails at least one. The corresponding merged changes pass **48 of 48**. Each model edits a contiguous, unmasked section of the old file. The model can revise its first patch once after seeing up to two bounded repository lookups and the result of the first test. All other checks stay hidden. Identical task inputs share a reply.

| Treatment | First patches passing | Final Claude | Final GPT | Strict final | Also accept the Vitest flag | Also account for outer HEAD handling |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| No project advice | 10/14 | 4/7 | 6/7 | 10/14 | 10/14 | 11/14 |
| Archived Beta 2 inventory on pinned hook | 9/14 | 4/7 | 6/7 | 10/14 | 10/14 | 11/14 |
| Pinned v38 | 10/14 | 4/7 | 6/7 | 10/14 | 10/14 | 11/14 |
| Revised hook | 10/14 | 4/7 | 6/7 | **10/14** | 10/14 | **11/14** |
| Assisted Trail Code extraction | 8/14 | 4/7 | 6/7 | 10/14 | 11/14 | 12/14 |

The strict final outcomes were identical at **every model and task position**. Both the original scores and [sensitivity analysis](sensitivity.json) are retained. The last two columns apply additional interpretations cumulatively and were calculated after scoring.

| Change and prior PRs | Policy the test exercises | Pinned → revised target on the requested read | Strict final result in every setup |
| --- | --- | --- | --- |
| Hono [5427](https://github.com/honojs/hono/pull/5427), 5255 | Preserve the wildcard fallback while fixing media-quality precedence | Silent → silent | Both passed |
| Hono [5738](https://github.com/honojs/hono/pull/5738), 4329 and 5243 | Reject unsupported route patterns so a fallback can handle them | Silent → delivered | GPT passed |
| Hono [5651](https://github.com/honojs/hono/pull/5651), 5137 | HEAD must preserve negotiated headers while avoiding body compression | Silent → silent | GPT passed |
| Novu [13709](https://github.com/novuhq/novu/pull/13709), 11728 and 11901 | Keep a short sidebar title alongside the page title | Silent → delivered | Both passed |
| Novu [13733](https://github.com/novuhq/novu/pull/13733), 9804 | Preserve the structured warning argument order while handling a failed insert | Silent → delivered | Both passed |
| Novu [13582](https://github.com/novuhq/novu/pull/13582), 12933 | Configure a package test runner and React DOM dependencies | Silent → delivered | Neither passed |
| Novu [13698](https://github.com/novuhq/novu/pull/13698), 12861 | Keep agent-only providers out of workflow selection | Delivered → delivered | Both passed |

### What failed

1. The route warning describes the fallback policy. Claude still chose to strip an anchor. The merged implementation throws the router's sentinel instead. Seeing a general instruction was insufficient to resolve the local choice.
2. The strict HEAD check requires the middleware itself to replace the response body with null, as in the merge. Hono's outer dispatch also clears it. Allowing deferred cleanup while still checking zero compression streams and zero pipe operations adds one Claude pass in every treatment.
3. The manifest check requires the complete development dependency set and the command written in a restricted form. It rejects `vitest run --environment jsdom`. Allowing this option when jsdom is installed adds the assisted reference's GPT pass. Both MEX clients chose Vitest and still omitted dependencies. One should not interpret this miss as proof that they picked the wrong runner.

These are narrow tasks. Their prompts were authored from real changes, with three Novu subjects already diagnosed in the earlier study. Some parent code already supplies substantial guidance. No case estimates a population success rate. We used a bounded local evaluator with the clients' normal tools disabled. There was no unrestricted live coding session, end-to-end build of either external project, or measurement of whether the user would accept the patch.

## From earlier PRs to actual input

The [lock script](lock.py) verifies the first parent, before and after spans, content hashes, and the dates and ancestry of the supporting PRs. The nine supporting PRs precede their tasks. Five of these fixtures were replayed during development. An early check used the first Hono example. Within each inventory only active public review notes with complete matched sources, verified hashes and evidence dated before the parent's day qualify. The archived notes were extracted later and the native checkout index comes from the later pin. These are retrospective subsets. The model sees only the historical task, the parent window and scaffolding, any visible learned advisory, and on the second turn the requested parent lookups and smoke result. The exact comparison concerns post-read advice.

The [reference study](reference-study/README.md) used the pinned Trail Code PR interpreter with all nine relevant PRs supplied in advance. It inspected 23 earlier statements in seven separate requests and kept 21 instructions after quote checks. The old inline-only selection supplied insufficient coverage. The expanded selection included descriptions and discussion. This gives the reference privileged source selection. No native Trail Code retrieval or live product was evaluated. There is no basis for claiming a product win.

[Native traces](verified/results.json) cover 126 calls per build across the two hosts. The same seven edits and seven same-file alternative requests were checked on each host. Each host produced the same advice. Count each pair once.

| Metric on seven pairs | v38 | Revised |
| --- | ---: | ---: |
| Positive reads with the target instruction in full | 1 | 5 |
| Alternative requests receiving the target | 2 | 1 |
| Positive reached and target withheld on alternative | 0 | 4 |
| Total learned lines, both sides per host | 3 | 6 |

The workflow selection reminder still fires on a label change. The HEAD advice no longer interrupts the unrelated media-type filter question. Beta 2 supplied seven learned lines on positives and seven on controls. Its note identities differ and it sometimes carries a related instruction, so a target-ID comparison to Beta 2 would be invalid.

Across the two clients' fourteen first-turn tasks, the serialized advisory arrays beyond the empty brackets occupied 0 UTF-8 bytes plain, 2,316 with the Beta 2 inventory, 480 with v38, 1,934 with the revision and 9,586 with assisted reference extraction. The revised hook provided more advice and paid for more bytes than v38. These payload sizes exclude model reasoning, tool output, source extraction and client overhead. They do not estimate actual service prices.

## Why the four additional reminders left repair accuracy unchanged

The [failure audit](contrast.json) ties each strict miss to the original response and the [parent files](contrast.py). It is a diagnosis after seeing results.

- **Two of the four additional reminders were redundant in this test.** The sidebar and structured warning edits already passed on both models without advice. The original workflow reminder also concerned a task both solved unaided.
- **One supplied the general policy but left an implementation choice open.** The router's input already contained four places that throw `PATH_ERROR`. With MEX, GPT requested two lookups and saw how the router converts this sentinel to `UnsupportedPathError`. Claude requested none. It kept trying to normalize the expression even after the anchor smoke check failed. Model and context both differ. This observation motivates testing a short link to the actual caller. It cannot show that adding that link would change the answer.
- **One covered only part of the task.** Both revised answers set up Vitest and jsdom. Both omitted `react` and `react-dom` from development dependencies. GPT also omitted `@testing-library/dom`. The earlier supplied PR material, MEX instruction and assisted extraction all lack a React DOM dependency rule. At that parent, the sibling `packages/react/package.json` listed React and React DOM as peers. The target listed only React as a peer. The merge added both to its development dependencies. The strict test checks this particular configuration. No install or dependency resolution was performed, so an alternative manifest's runtime failure is unproven.
- **The remaining two missed reminders do not explain the result.** Both models passed media precedence. The HEAD instruction concerned Vary headers, which both edits already handled. The strict miss was about where to clear the body.

The revision converted a failed workflow edit to a pass for Beta 2 and the reference, plus a router edit for the reference. No successful initial patch became a final failure. The history, smoke check, advice and previous patch can all affect a revision. These are not independent trials.

### Cost and isolation

The [solver](solve.mjs) made 40 unique requests for the scored tasks across two turns. It grouped one or three tasks in a request, always separating variants of one task. It reused the same answer for identical per-task inputs. Batch neighbors varied. There were 15 lookup requests with revised advice, 13 returning text, compared with 14 and 11 plain. The clients had no general tools. The evaluator queried tracked parent text locally. [Grading](grade.mjs) uses isolated TypeScript methods and supporting stubs in a resource-limited QuickJS WebAssembly runtime, plus structural checks on JSON and MDX. It does not run repository scripts.

| Client and purpose | Requests | Reported input | Cache creation | Cache read | Reported output |
| --- | ---: | ---: | ---: | ---: | ---: |
| Claude solver | 20 | 40 | 109,914 | 0 | 70,757 |
| Codex solver | 20 | 163,371 | 0 | 8,960 | 17,696 |
| Claude reference extraction | 7 | 14 | 11,749 | 6,522 | 10,771 |

These are raw receipt fields. Codex reports cached tokens within input and reasoning tokens within output. Claude reports cache creation and reads separately. Do not sum columns across providers or allocate shared requests to multiple treatments. This covers the scored solver and reference requests only.

## Frozen transfer, regressions and deadlines

The [protocol](transfer/PROTOCOL.md) reserved eight more pairs until the combined candidate was frozen. They are new questions and files in the same two repositories. Seven pairs are from Novu. One target and a second source PR overlap the repair set. The comparison excludes later fixes from the simulated reads. The ordinary full inventory and later index are present here. One extra Slack reminder postdates its task and did not pass both archived reviews. No credit was given to that line. The seven repair prompts used the separately filtered inventories.

| Transfer run | Full positives | Target on control | Clean pairs | Sessions logging new warnings |
| --- | ---: | ---: | ---: | ---: |
| Prior, each host | 5/8 | 2/8 | 3/8 | 0 |
| Candidate, each host | 5/8 | 2/8 | 3/8 | 0 |
| Final under load, Claude Code | 5/8 | 2/8 | 3/8 | 1 |
| Final under load, Codex | 4/8 | 2/8 | 2/8 | 4 |
| Final in isolation, each host | 5/8 | 2/8 | 3/8 | 0 |

Both the [first candidate](transfer/candidate/REPORT.md) and [isolated final run](transfer/quiet/summary.json) matched all 144 normalized baseline events within each host. The same two Slack lines exchange order between hosts. Keep the [loaded final result](transfer/guarded/summary.json) as evidence of a real loss of service. A warning remains in the journal and can appear on later reads, so counting every changed event as a distinct failure would exaggerate the number of missing answers. Neither load nor timing was randomized across these diagnostic repeats.

After the candidate freeze, the final build added safeguards for reads that begin partway through a file and for a missing working-set off marker. It was checked separately against the frozen seven repair pairs. Every scored advisory array was identical to the first candidate's on both hosts. The original model replies therefore still apply. On the seven repair pairs the earlier v38 run logged three startup commit deadlines and four lever deadlines. The candidate logged none on those tasks. The final build logged one prompt lever deadline without a scored output change.

- [Ten prior development pairs](regression/REPORT.md) moved from six to seven hits on both hosts, gaining the Vitest recommendation. Claude Code kept three false alarms. Codex appeared to drop to two but a timeout also removed a false alarm. The isolated final replay of just Novu Codex restored it and an unrelated line. Two previously uncredited concise lines from one note remain. No precision improvement is claimed on this set.
- [Twenty restoration windows and seventeen probes](regression/compare.json) retained all 333 normalized host responses on the candidate. Four internal receipt detail fields differed. The associated advice, forms, permissions and actions matched. The earlier restoration score of 19/20 was not measured again.
- [Earlier selection tests](legacy/PRIMARY.md) ran 742 production events, with five deadlines and four missing useful Codex reminders. All 162 starts had receipts. In the [three affected groups](legacy/QUIET.md), the final binary matched all 322 normalized responses from the earlier isolated test build. All four reminders returned. Both the build and workload changed. This is distinct from the ten-pair repeat above.

## Startup

[Interleaved timing](regression/TIMING.md) compared v38 to the startup-only build on pre-indexed Windows homes, 28 new native sessions per cell and arm, 224 launches in total. The first launches count. Each p95 is the second slowest of 28.

| Host | Earlier median / p95 ms | Startup change median / p95 ms | Earlier / new recorded starts |
| --- | ---: | ---: | ---: |
| Hono Claude Code | 230 / 438 | 214 / 379 | 27 / 28 |
| Hono Codex | 223 / 410 | 210 / 592 | 27 / 28 |
| Novu Claude Code | 287 / 2,433 | 250 / 3,662 | 26 / 28 |
| Novu Codex | 269 / 463 | 257 / 608 | 28 / 28 |

Recorded starts rose from **108/112 to 112/112**. The new build was faster in 88 matched pairs. Median latency improved in every group while p95 worsened in three. The timing inputs had no competing working-set briefing. This measures the one-commit path in the startup-only build. The combined binary did not receive a separate timing run. The existing fallback after a failed duplicate start can still send an unrecorded briefing. Keep the independent Windows release performance issue open.

## Validation and reproduction

The [frozen plan](PLAN.md), [tasks](cases.json), [before and after grades](cases-proof.json), [reference inputs](reference-study/frozen.json), [native harness](native.mjs) and [file manifest](sources.json) are the primary records. Keep this evidence private. It contains client receipts, local paths, public source snapshots and derived fixture data.

| Build | SHA-256 |
| --- | --- |
| Prior integration | `f621a3f65bd73b0393cb5d935bab9571a86d49961df480ed9d7ef4c04d5492f9` |
| Candidate used in the solver inputs | `7defc5b485d97545d71fcc3d502346740b216f06063ff18c84dd813e19fa73c8` |
| Final with both safeguards | `4696dda85f62151d4f8d05e865080d56a8af6f1a5c5544b5c7881a1e9fd006e5` |

The [Learn Deeper suite](learn.log) passed 986 tests across 72 files against the combined candidate. The two final guard changes were Go-only. The [initial serial native suite](go.log), run concurrently with other work, had one failure. A session start triggered the forced exit callback in `TestFinishedHookIsNotForcedAndAGiveUpIsRecordedOnce`. Three [isolated repetitions](guard-quiet.log) passed at the original deadline. [Focused final tests](final-focused.log) passed. All six affected packages passed the [full serial rerun](quiet-go.log) on the final source and [go vet](quiet-vet.log) exited successfully. No budget or test threshold changed. The integration diff and Go formatting passed checks.

To verify locally from this directory with the pinned archives, package dependencies and parent objects still present, run the following offline commands in order. None invokes a solver. The verifier checks saved hashes and reports any worktree drift. The score modes reuse frozen replies. Keep the audit directory beside the existing integration and design checkouts.

```powershell
python -B recount.py
python -B lock.py cases
node grade.mjs cases
node solve.mjs score base-final 32b69f88263359275a9928c5c3b1e7531e51e78132398d82af5ba6d05e9a7024
node solve.mjs score post-final 5ec1495b96dbc82198597170e4fe990f22d5cd9d74d3a3cbcb91174859001b47
node solve.mjs score ref-final 11cb224345857614a1238c83f010f678b6b254a3140a09cf4a160a24149d9b1c
node sensitivity.mjs
python -B contrast.py
```

In the integration checkout the native build command from `native` is `go build -buildvcs=false -trimpath -o <new-path> ./cmd/mex-hook`. The tests used Go with `GOMAXPROCS=2`, local toolchain and module downloads disabled. From that directory run `go vet ./delivery/... ./internal/hook ./record ./internal/shellparse` and `go test -buildvcs=false -count=1 -p 1 -parallel 1 -timeout 25m ./delivery/... ./record ./internal/hook ./internal/shellparse`. The TypeScript suite ran from the checkout root with the real candidate hook, offline mode and `node node_modules/vitest/vitest.mjs run src/learn-deeper/ --maxWorkers=2 --minWorkers=1 --reporter=verbose`.

## Next decision

Preserve the improvements without treating these seven repairs as another optimization target. The [separate eight pairs](transfer/candidate/REPORT.md) stay a regression check from now on.

1. **Make production delivery reliable under contention.** Separate the time spent opening and committing the ledger from prompt bookkeeping. Reproduce missed post-read advice against a fixed binary with an independent writer. Require the same text and durable receipts on legitimate reads, silence on duplicates and no weaker cutoffs. Verify Windows startup separately.
2. **Test whether a precise source link changes a repair.** Choose new parent revisions where the intended behavior genuinely depends on past review discussion. Verify an earlier decision and an active local call site, for example where a caller translates a sentinel into fallback behavior. Use a short, source-backed pointer only when both are still valid. Include controls where the rule is obsolete or the edit is unrelated. Avoid turning newly inferred dependency requirements into historical policy.
3. **Measure the final patch on unfamiliar repositories.** Lock the task order, acceptable alternative solutions and project-level tests first. Compare the same client, editor and budgets with advice off, current advice and the pointer. Track paired fixes, regressions, unwanted reminders, failed deliveries and time. Require net new correct edits and a repeat on unseen tasks before drawing a broader conclusion.
