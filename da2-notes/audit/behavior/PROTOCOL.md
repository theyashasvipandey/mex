# First-read proposal pilot, 14 December 2026

This small development check measures the next proposal made from fixed context. Two generators see the same inputs in independent one-turn sessions. The endpoint is a written proposal. It does not establish that a patch applies, tests pass, a model chose the same file unaided, a native host injected this exact material in ordinary use or a later reviewer accepted a change. The pilot uses only cached public practice material. It leaves the frozen 23-task real-agent draw, held-out answer key and product checkout untouched.

## Sample

Use the pre-existing 20 paired practice cases in [paired-922b09315c.json](../paired-922b09315c.json), SHA-256 prefix `b2810462b8f5`. Require at least one review event labelled `nonAI` by the existing classifier, a raw v3 candidate read reply with a learned entry before any edits and no changed workflow files. Sort by the sum of pre-edit bytes in the file list, then by repository and PR. Take the smallest three. This deliberately favors short contexts and tasks with delivered learning. The selection was made on known development data. Neither event counts nor the classifier establish authorship.

| Task | Base file sent to both generators | Review criteria |
|---|---|---:|
| OpenSandbox 2152 | oseps/README.md | 2 |
| InsForge 1971 | docs/introduction.mdx | 2 |
| OpenTelemetry Python contrib 4864 | instrumentation/opentelemetry-instrumentation-logging/src/opentelemetry/instrumentation/logging/handler.py | 1 |

The snapshot contains only the file at the first learned read, from the PR's base commit. File selection is assisted by a historical trace. Earlier reads without advice are omitted. This is a material limitation for the InsForge task because the omitted context includes another locale. The requested change is the original PR title. Completeness of the PR description and repository policies is not assumed.

## Treatments

1. Defaults includes the standing lines and setup commands, the same start and prompt messages, and non-learned facts at the first learned read.
2. Learned includes the unmodified model-visible native reply from the recorded Claude Code PostToolBatch. The only extra read content compared with defaults is learned advice and its envelope when no other facts share the block.
3. Trail adds the saved init lines in the practice score kit at the start, with exactly the same control content as defaults. This is a modeled comparison with a fixed set of saved lines, not a test of the latest Trail-Code client.

All three receive the same file contents at the same stage. No diff, proposed edits, review criteria or future hook messages enter the generator prompt. A post-edit or commit reminder cannot earn credit here. Each case rotates arm order. This is a Claude Code context shown to two generators. Codex results here do not measure its native adapter.

The archived trace build was 1ccaa339. The replay had already shifted historical clocks and used stored entries, so any conclusion is conditional on those actual saved messages. This does not test new learning from source. Check [keys.json](keys.json) for the exact build tuple, commit, trace sequence, archive hash and inputs per task. The hashes of [batch.json](batch.json) and [grade-batch.json](grade-batch.json) begin with `41ffdd084ccc` and `c7bb72016428`.

## Judging

The five rubric texts in [grade.mjs](grade.mjs) are paraphrased from the original public practice events. Their hashes and the event list are checked before preparing panels. The rubric was composed during setup, before inspecting proposal content. Each panel contains all three proposals from one generator and one task in a deterministic hash order plus the base file, title and criteria. The judge sees no arm labels, filenames of responses, generator identity or treatment blocks. The shared public documentation itself may mention model products. Prose style and repeated guidance may still reveal clues to the judge. Proposals in one panel are correlated. Independent grading sessions from both providers use the same ordering.

Use one independent label per review criterion. Addressed requires an explicit, actionable solution. Repeated requires evidence that the proposal repeats the problem. Silence and inapplicability are unresolved. A non-substantive answer cannot receive addressed credit. Separately record whether the overall proposal is substantive and contains concrete harm supported by its contents. Disagreement stays visible. An explicit gain or loss in the paired comparison requires both judges to agree on both compared labels. The other outcomes distinguish splits and unchanged addressed status. Do not infer significance, generalize the results or count an unresolved concern as a prevented objection. Preserve unparseable and incomplete attempts and report them separately.

## Reproduction

From the da2 directory, run the following with Node 24 and the cached local Git objects. The preparation, validation and scoring commands make no model or network calls. Each write checks for an exact match if the artifact already exists.

```powershell
node audit/behavior/prepare.mjs
node --test audit/behavior/test.mjs
node audit/behavior/grade.mjs
node audit/behavior/score.mjs
```

For a new collection, the generating CLI receives only each prompt in batch.json in a separate tool-free session with no prior memory. Save plain output under `responses/<generator>/<id>.txt`. The grading CLI receives only each prompt in grade-batch.json in a separate session. Save its JSON under `grades/<grader>/<id>.txt`. Both families are labelled `claude` and `codex`. No grading session should have access to the answer mapping. The scorer verifies response, prompt and panel hashes, requires exact labels and refuses incomplete inputs. It accepts a bare JSON object or one exact JSON code fence. New collections should use a distinct copy and preserve prior receipts.
