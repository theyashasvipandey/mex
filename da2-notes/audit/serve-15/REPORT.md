# Learn Deeper delivery, 15 December 2026

The local candidate keeps the [v35 extraction and routing](../preserve-15/REPORT.md) and improves how personal trials reach the agent. On the same 52 questions, 19 received an actionable, supported and directly relevant instruction, up from 12. Both independent reviewers marked 18 lines irrelevant, down from 32. **Keep for development.** The same-file controls still show too many interruptions. We have no evidence of release readiness or general superiority over Beta 2 or Trail Code.

[Source checkout](C:/mex-test-tmp/da2/join) on `da2/verify-delivery`, base `d13c12fe`, local edits. The files and binaries are identified in [the manifest](sources.json). The older working copy stays separate.

## How it works

The [Claude Code hook reference](https://code.claude.com/docs/en/hooks) and [Codex hooks](https://developers.openai.com/codex/hooks/) describe prompt and tool lifecycle events. [Trail Code](https://github.com/trailhq/Trail-Code) describes prompt-time learning delivery. Our previous delivery experiments already showed the cost of sending many plausible instructions. I used the request to select possible advice without spending extra visible prompt context, then used a successful read to establish when to surface it. No model call, network request, embedding service, client install or new permission is needed for that choice. We did not run a competitive comparison.

- [Selector](C:/mex-test-tmp/da2/join/native/delivery/task_read.go) and [tests](C:/mex-test-tmp/da2/join/native/delivery/task_read_test.go). A typed question can defer an unrelated personal review trial in an exact file or identify a narrow subject before it appears in a partial read. If the user names a verified file, a matching subject plus a direct relative import into its scope or a matching test filename can surface the trial early. Repository-wide advice still needs ordinary evidence. Documentation can identify where to create a component or repeat a submission step when reading its contribution guide.
- The local read cache contains a timestamp, one byte per entry up to 2,048 entries and a SHA-256 checksum tied to their identities and revisions. It omits prompt text, search terms, named paths and source. A session, host, project or checkout change prevents reuse. It is invalid after 15 minutes. Lifecycle events and new requests clear or replace it. An interrupted host can leave an expired file. This is a delivery hint with no authority over an edit or a verdict.
- The ordinary gates still cover evidence, entry state, retirement, repetition and shared budget. Skipping an irrelevant read leaves the note available. A literal import match can be fooled by text resembling code and misses aliases. The selector is lexical and does not understand every exception or negation.

## What changed on actual hook responses

[Analysis and per-project results](reads/final/blind/RESULTS.md) · [Raw rollup](reads/final/blind/report.json) · [Fixed inputs](reads/locked.json)

Each build replayed 504 native events across Claude Code and Codex with isolated homes, identical source windows and the same 190-note inventory. The same 52 questions ran on both formats. Both produced the same learned lines in the same order. Six more Claude Code edit-control sessions were excluded from the read count. The panel received 63 anonymized cards, including six needed to validate undelivered targets. Both judges checked all positive and negative labels. A strict task needs a source-verified, active, directly useful instruction actually visible to the agent. A locator alone does not qualify.

| Metric | v35 | First candidate | Graded delivery |
| --- | ---: | ---: | ---: |
| Strict tasks out of 52 | 12 | 15 | 19 |
| Strict tasks excluding a source quote already read | 12 | 14 | 18 |
| Strict tasks on original 20 | 3 | 5 | 5 |
| Relevant lines by both reviewers | 13/46 | 16/35 | 20/40 |
| Irrelevant lines by both reviewers | 32 | 17 | 18 |
| Disagreements | 1 | 2 | 2 |
| Positive target delivered out of 16 | 9 | 10 | 14 |
| Target fired on unrelated request out of 16 | 9 | 8 | 9 |
| Correct positive and no target on its control | 0 | 2 | 5 |
| Correct positive and completely silent control | 0 | 1 | 4 |

We removed 17 lines unanimously judged irrelevant. We added 7 relevant, 3 irrelevant and 1 disputed line. No jointly useful line vanished in the comparison. The new false alarms include a public API reminder on an import-example correction. Two positive misses remain on wildcard precedence and recomputing workflow status. One Novu form note failed independent source review yet still appeared in both halves of a pair. No proposed entries surfaced.

The first candidate missed a previously useful subscription eviction instruction. The word identifying the action was also part of the filename. I corrected that and allowed narrowly linked reads. Consequently the final paired comparison is development evidence. The separate [InsForge and Paparazzi check](transfer/README.md) had five locked pairs. With typed requests, positives moved from 2 to 4 and false alarms stayed at 2. Both gains came from InsForge. Secret deletion was still missed. Without a typed request these results stayed at 2 and 2. This test injected previously assessed drafts into a native fixture. It cannot measure the end-to-end learning pipeline.

### Correcting for the task itself

The historical 20 provide very little evidence of new task capability. Three old successes remain. A Hono contribution reminder repeated the source just opened. The other new success points to the right adapter directory, but the task requested a new Ant adapter and [the pinned checkout already contains one](reads/inputs/hono/tree/adapters/ant/package.json). We cannot count this as successful creation guidance. The raw panel results above are preserved. Removing this example as well as literal document echoes leaves **17 strict tasks for the new arm and 12 for v35 across 51 remaining questions**. On the historical subset alone this leaves three in both arms. The earlier Beta 2 run scored three full instructions on its own panel. Its useful callback, middleware option and URL instructions remain missing in this candidate.

### What the agents actually chose

The [separate decision probe](outcome/README.md) used the real read windows and hook text. On five selected valid positive tasks the agents matched the local convention in 5 of 10 answers on v35 and 10 of 10 with new delivery. Both changed to MSW for the HTTP tests and correctly dropped environment identity from the worker key. All six control answers per arm stayed on task. Two agents answering the same five questions do not create ten independent tasks. These were isolated answer probes on changed examples. No live programming run, code execution, or general success claim follows.

## Edits and extraction

The [proof replay](proof/README.md) and [graded binary evidence](proof/final-evidence.json) verify a single-line reversal of a proven fix in a pinned JS or TS file. Both string delimiters now trigger the same one-time intervention on Hono #4611. A deliberate retry goes through. The corrected form produces no stop. This requires a unique site, the unchanged file, exact reviewed and fixed regions and a simple quoted argument. Ambiguous changes, accepted alternatives, templates and missing evidence do not gain a new stop. Historical simulation and post-edit attribution retain their literal behavior.

The [writer experiment](learning/frozen.json) recovered four typographic substitutions and grouped related choices. We replayed 39 triage answers and nine old writer responses and reproduced all 206 original drafts. Four affected batches ran fresh. The header preference returned as a draft. The callback example remained absent and the URL evidence did not establish a durable general instruction. Three previously verified decisions disappeared around #5233, #4382/#4646 and #9554. We kept the [rejected changes](learning/v36-vs-v35.patch) and [comparison](learning/comparison.json) privately and restored the writer byte for byte. Generating more drafts did not justify those losses.

## Runtime and verification

The [timing check](overhead/README.md) compared the graded selector to a version that checks for process rules only when a new read match needs it and skips path parsing on text without a slash. Median selection and save fell from 7.86 to 2.23 ms on Hono and 17.81 to 4.03 ms on Novu. Warm read medians rose from 0.29 to 0.36 ms and 0.33 to 0.42 ms. A repeated larger fixture of 724 usable notes took 13.94 ms for prompt preparation and 0.96 ms for a warm read. These exclude ordinary hook and client work. The pre-edit code was unchanged.

The product uses the faster version in `optimized.exe`. The [equivalence replay](reads/optimized/EQUIVALENCE.md) found identical normalized visible responses and decisions on 504 events in 110 isolated sessions. All 2,407 ledger rows reconciled after ID and timestamp normalization. All [40 transfer fixtures](transfer/OPTIMIZED.md) were also equivalent. This comparison used no new judges.

The [full Learn Deeper run](final-tests.log) passed 953 tests in 69 files with the graded executable selected. The optimized run passed all [37 pipeline and lifecycle tests](optimized-integration.log), [native delivery tests](go-optimized.log) and Go vet over those packages. [Type checking](types.log), [Node build](build.log), Go formatting and Git whitespace checks passed. This is scoped development validation. Full pre-PR CI, live host runs, robust later-review cases, GitLab coverage and the independent release evaluation remain open. No sealed evaluation, release or publication occurred.

Run `python -B verify.py` from this directory to check the current product against the source manifest and recount the main scores. The check expects the local checkout and the preceding preserve-15 evidence. The subreports retain receipts, control cases and evidence-specific verification commands. Keep these files private.
