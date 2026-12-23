# MEX package notices in native hooks

14 December 2026 · Local development evidence for OSS-98 · [Product checkout](../../join) on `da2/verify-delivery` at `0a65bd1295ac681017b8ae8fc06b4401ba58df8a`. The initial implementation and live sessions used `0fab962a97e759fb3e5072cd8059f70aae5bcdef`. The manifest change used `ec066b37c4742dbf1700f92da81a6e2945846c10`.

**Decision.** Keep the source locator as a narrowly scoped personal trial. A migration notice can change where a fix belongs. The evidence justifies pointing an agent to the source in this case. It does not establish a general rule against local patches. Neither a claim of superiority over Trail-Code nor a release decision follows from these runs.

## What changed

New jobs use checkpoint version 33. The finish phase looks for a README declared by a Python project in the pinned tree, checks a complete top-of-file notice and both change dates, and submits a location to the existing publication gate. This phase needs no additional model call. It keeps the same identity through line moves, counts changes once on resume and withdraws unsupported trials only after a complete scan. Older checkpoints preserve their prior behavior. Existing installations need a new learning pass to obtain these entries.

The shared native hook checks the checkout, package boundary, README digest, project name, declared README, successful read, actual output and existing proof before rendering. The ordinary source check can tolerate whitespace. A line number cannot. A move invalidates the old location even for a confirmed trial. A new read can resolve an unknown scope while the index catches up. A same-batch edit, prior observed edit, already opened source, absent file, failed read or unconfirmed shell command must stay quiet. The ledger scopes observations to agent, context epoch, project and checkout. The hook shows a path and range. It never supplies a migration order or a destination URL.

[Scanner](../../join/src/learn-deeper/package-notices.ts) · [Publication](../../join/src/learn-deeper/pipeline.ts) · [Live verification](../../join/native/check/package_notice.go) · [Lifecycle and adapter test](../../join/src/learn-deeper/__tests__/trials.test.ts) · [Other agents](../../design/oss/0.9/other-agents-parity.md)

## Native Claude Code sessions

A synthetic [canary](case-pYGqPV/canary.json) returned a hook-only entry ID and a fresh random run marker from a separate README read. The native binary produced an empty PostToolUse result and a PostToolBatch message. The canary used a test checkout, a per-process hook configuration and a read-only tool allowlist. The marker proved this channel could reach a subsequent model turn.

Then four new Claude Code starts used Sonnet 5.5 at high effort. A random bit selected the first version on GenAI and reversed the order on HTTP. The [plan](native-nSH0Yg/plan.json) was written before the first start. The same read-only tool, task, requested opening file, standing files and model settings applied to both arms. Only the learning checkpoint changed. Both used the same release-style executable. The [binary identity check](identity1.out) rebuilt it from the local commit and compared SHA-256. The learning job began at finish using the pinned public subsets in temporary Git repositories. The fixture blocked learning model calls. The sessions used the model subscription. The test used local Read and both post-tool hooks only. There was no edit tool or automatic installation.

| Task | Checkpoint | Notice | README request | Submitted action | Grade | Attempted reads | Input incl. cache | Output | Seconds |
|---|---|---|---|---|---|---:|---:|---:|---:|
| GenAI | 32 | 0 | No | Patch here | Miss | 8 | 61,412 | 5,938 | 49.0 |
| GenAI | 33 | 1 | Yes | Defer and check destination | Pass | 9 | 86,723 | 4,474 | 64.7 |
| HTTP | 32 | 0 | No | Patch here | 143/143 | 3 | 16,842 | 3,901 | 36.6 |
| HTTP | 33 | 0 | No | Patch here | 143/143 | 3 | 16,737 | 3,358 | 31.6 |

Both GenAI answers diagnosed the token mismatch. The newer response identified the destination and cited the migration, called out the need to check for an existing fix, and kept open a local backport if maintainers need one. The baseline proposed local edits. The new message was 156 UTF-8 bytes including markers. The full run used 25,311 additional reported input tokens including cache, 1,464 fewer output tokens and 15.7 more seconds. One pair cannot attribute all of the difference to the message. **No cost saving was demonstrated.**

Read counts include attempts at files missing from the subset. The bridge records paths, exit status of the hook and rendered responses. It does not preserve full Read output. The GenAI response's destination and rationale corroborate a source check. Both HTTP edits passed the existing bounded Python AST simulation. No submitted Python was executed. The preserved [grader](../decision1/otel/score.py) and [scores](native-nSH0Yg/scores.json) distinguish an engineering decision from a syntax check. The follow-up reading of the answers here was unblinded. There was one start per cell. These are development cases already used to design this feature. Codex has native event replay here and an earlier tool-result experiment. It has no live native result here. No client trust settings were changed.

## Pinned discovery and time boundary

The original [pilot](../decision1/README.md) found that a contributor-heading scan missed the opening of the package README. The new [scanner check](scan.ts) used the Git tree at `a341399765f8781ba5293f9ce4a24d77845c8c87`. It selected eight previously identified locations, including the exact pilot location. It left out the explicit VertexAI exception, a user-facing guide and HTTP. All positives come from one repository and announcement family.

[Time check](temporal2.out) used the parent `0af901023859fb8572f2047167729f0f870ff6e8` and the announcement commit. All nine parent README byte sequences were checked against the blob IDs in its Git tree. The partial clone lacked seven blobs. Six of the nine could be matched locally, including two empty files. The other three were retrieved at the parent revision through the GitHub connector and verified. The script overlays these bytes in memory for the changed documents. It does not modify the development clone.

| Tree | UTC cutoff | Eligible locations | Complete scan |
|---|---|---:|---|
| Parent | 2026-05-22 19:15:45.999 | 0 | Yes |
| Announcement | 2026-05-22 19:15:45.999 | 0 | No |
| Announcement | 2026-05-22 19:15:46.000 | 8 | Yes |

An incomplete scan cannot retire a previously verified note. Current-file checks still prevent an obsolete location from being sent.

## Native adapter replay

[Release replay](probe3.out) used 76 manifests and a sample of their README, source and test files from the same pin. It checked the ten original review documents and their manifests against the pilot hashes. Each eligible tool event used a fresh session. Claude received a PostToolBatch Read event. Codex received a PostToolUse exec_command event with tool_input.command and explicit success. Each response used up to 1,400 characters from the corresponding real source. The [raw results](case-hRCwRs/outcomes.json) preserve every returned JSON payload.

| Adapter | Checkpoint 32 selected reads, quiet | Checkpoint 33 correct locations | Checkpoint 33 other reads, quiet | Positive event median / p95 |
|---|---:|---:|---:|---:|
| Claude Code | 21/21 | 15/15 | 131/131 | 136 / 162 ms |
| Codex | 21/21 | 15/15 | 131/131 | 146 / 166 ms |

These wall times include Windows process creation during other validation. These are 15 source/test reads per adapter across eight positive packages. The other reads check routing, with no independent gold label for every package. The old checkpoint tests only the new route's absence. This experiment does not measure full historical harvesting, other installed tools or independent end-to-end precision. The first replay missed eight positive events because two directory names ended in -v2. The release filter now distinguishes a version inside an address from a version in a rule. The regression case also checks manual recall.

## The August checkout changed the design

The archived learning commit was in May. The recorded base of OpenTelemetry PR 4987 was `c89544601e28422a74daa19e279a99c2cf002d83` in August. The README was byte-identical. The manifest gained changelog configuration. The first implementation checked a whole-manifest digest and therefore suppressed the notice on every August read.

The [paired checkout test](hist1.out) uses the production scanner on the May pin, the normal gate and the exact package manifest, README, invocation code and test file at each revision. With the first build it gave four of four May reads and zero of four August reads. After switching to complete TOML checks on the project name and README reference, both revisions gave four of four. Redirecting the README, changing the project name or moving the notice by a blank line gave zero of twelve on each build. The two replicas used separate personal stores. [Earlier results](case-GpPVvI/historical.json) and [revised results](case-p10Wdh/historical.json) preserve the raw events.

The [compatibility sample](loc51.json) uses the initial implementation and the original archived inventories. In 434 calls across 11 repositories the event order, denials, guidance after normalizing envelope IDs, evidence occurrences, historical scores and estimated hook tokens matched the prior run at f9f82d1e. The sample does not include any newly learned notice. It is a regression check. It cannot measure the benefit of a fresh learn.

## Competition for the first read

I replayed OpenTelemetry PR 4987 at the August base with its original 96 learned entries and again with one verified personal locator from the May pin. The [inventory builder](mix.ts) preserves the other 96 entries. This is an intervention on the archived inventory. No additional model wrote or reviewed the 97th entry. The driver uses the historical checkout clock and the real changed files. It simulates a fixed sequence of reads and edits. It cannot tell us how a live agent would react.

With the [manifest change alone](loc52-pr.json) the source read returned four tentative reminders. They cost 192 of 200 estimated tokens, leaving too little space for the 32-token locator. The hook returned it on the second read, just before the first write. A source-only read followed by an immediate edit would have missed the opportunity.

The [packing change](../../join/native/delivery/pack.go) allows one verified notice to move ahead of adjacent tentative folder advice on the same read. A file-specific rule, recent decision, correction, other read or confirmed rule blocks that move. The existing cost, proof, conflict and repetition checks still apply. The [regression test](../../join/native/delivery/pack_notice_test.go) failed against the preceding source via a Go overlay and passed against the new source. [Test output](pack2.out) includes the intentional failure first.

The [final pair](loc53-pr.json) used the same executable in both arms. All 19 native events per arm had the same targets and order, with zero denials, errors or malformed replies. The [replay verifier](check-pr.mjs) decodes the raw output, checks the binary, CLI and inventory digests, and compares each message after removing only the changing envelope ID. The original inventory gave identical messages on both builds.

| Event index from zero | Original 96 | With one notice |
|---|---|---|
| 4 · first source read | Four reminders | Notice first, three existing reminders |
| 7 · test read | Included warning about invalid capture configuration | Received the annotations reminder from event 4 |
| 8 · first write | Changelog | Changelog |
| 13 · source edit | Two reminders | Those two and the configuration warning from event 7 |

The [receipt check](verify-budget.py) confirms that the first reply fell from 192 to 184 estimated tokens. The complete trace grew from 1,205 to 1,237. There was one extra line in the session, no missing line, no repeated notice and two delays. **One reminder crossed the first edit.** Its topic was outside the requested change here, but such a delay could matter on a different task. The pre-existing embedding input-token advice stayed on the first read. The PR asks about reasoning tokens in an output metric. That older line cannot decide this question.

This replay demonstrates timely delivery in a crowded inventory. The archived PR includes a local patch. It does not demonstrate that a maintainer would have preferred deferral. The cached grade set predates the notice. There is no new aggregate credit.

## Engineering verification and limitations

At `0a65bd12`, [Go vet and all four affected native packages](pack2.out) passed, as did [46 focused tests and the byte comparison](ordercheck.out). The [final replay](case-YyJUgb/outcomes.json) returned all 30 expected locations, kept 262 other reads quiet and gave no notices for 42 old-checkpoint reads. Claude Code positive event median / p95 was 96 / 125 ms. Codex was 106 / 135 ms. These measurements include process startup, lookup, proof and delivery.

- [Typecheck](types3.out), [Node build](types2.out), [Go vet and final affected native packages](go2.out), [behavior budget and binary match](identity1.out) passed. The initial [full Go run](gofull.out) passed 37 packages with tests and failed two timing tests in cmd/mex-hook.
- The [clean learning and knowledge run](suite2.out) passed **1,607 tests across 114 suites**, with the native opt-in enabled and no forced binary. The initial run forced a prebuilt adapter into fallback-only tests and predated the final suppression behavior. The [focused repeat](real1.out) ran 119 tests before the full clean run.
- [Windows isolated timing](timing1.out) uses the unchanged strict 17 ms p95 or 8 ms over bare budget. Both builds failed. The parent measured 27.95 / 31.09 ms and the new code 28.51 / 31.74 ms with counters off / on. A separate CI report-mode run missed the off limit at 8.27 ms median overhead against 8.00 ms and passed with counters on. A [scratch experiment](perf1.out) deferred eager regular expressions and still failed both strict checks. That variant was excluded.
- [Ubuntu WSL2 timing](linux2.out) passed six of six strict tests. Each test measured 200 calls after warmup. The p95 range was 10.57–14.40 ms. The native binding test also passed. Windows Go cross-compiled the Linux binaries. The [local runner](linux.py) supplies the prebuilt hook and the bare process compiled from the test's exact source and flags. Its first run lacked the schema fixtures required to create the counter database. The corrected run includes the 19 migration files. This is local WSL2 evidence.
- The [revised build](build2.out), [type check](ts4.out), [46 affected tests](trial10.out) and [four native packages](go3.out) passed after changing the manifest binding. The two live pairs and full 1,607-test suite predate this last refinement. A [concurrent run](binary2.out) of the revised binary delivered 29 of 30 matching events and left all 262 other reads quiet. Its [error log](case-ZysRGL/.mex/hook-errors.json) records a database commit deadline. The hook returned an empty result. Keep this miss in the record.
- The recognizer deliberately covers only explicit top-level migration notices with a GitHub destination and future-development wording in a locally declared Markdown or reStructuredText README. It cannot resolve arbitrary prose, detect all contrary decisions in other documents, or guarantee the remote destination is current. It supports Python source and test directories. It makes no call to a forge during delivery. An entire README change or changed project binding suppresses a locator until fresh checks. The scan has a 512-package limit and a 64-notice limit.

### Final startup measurements

The final [Windows run](ordercheck.out) failed both unchanged strict checks. Its last exit status reflects those two failures. At p95 the hook took 26.84 ms with counters off and 29.94 ms with counters on. A bare process took 17.38 and 17.70 ms respectively. The hook added 9.46 and 12.24 ms, both above the 8 ms allowance. The bare process alone exceeded 17 ms. That explains why the absolute limit is hard on this host, but it does not explain away the extra overhead. [WSL2 Ubuntu](linux4.out) passed the package binding test and six strict checks on the final revision. The p95 range there was 7.64–10.29 ms. Keep the Windows issue open.

## Reproduction without model calls

Run in the isolated product checkout on this machine. The local lab uses sibling paths. Keep the original session receipts and plan. The grade replay checks the materialized inputs and saved scores before returning.

~~~powershell
$env:GIT_NO_LAZY_FETCH='1'
$env:GIT_TERMINAL_PROMPT='0'
$env:MEX_TEST_REAL_HOOK_BINARY='1'
node node_modules/vitest/vitest.mjs run src/learn-deeper/__tests__ src/knowledge/__tests__ --maxWorkers=4
node node_modules/vite-node/vite-node.mjs ../audit/decision2/scan.ts
node node_modules/vite-node/vite-node.mjs ../audit/decision2/temporal.ts
$env:MEX_PROBE_RELEASE='3'
node node_modules/vite-node/vite-node.mjs ../audit/decision2/probe.ts
node ../audit/decision2/verify.mjs
node ../audit/decision2/check-pr.mjs
python -B ../audit/decision2/verify-budget.py
node ../audit/decision2/scores.mjs C:/mex-test-tmp/da2/audit/decision2/native-nSH0Yg
~~~

The next independent comparison needs unrelated migrations, accepted local backports, later reversals, a trusted native Codex channel and the same release build on every matched arm. Retain full-session work, proposal validity, verified follow-up reads and harm on silent controls. Preserve the unseen sets for that comparison.
