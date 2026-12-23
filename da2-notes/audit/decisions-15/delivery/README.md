# Historical release references on a file read

Private engineering audit, 15 December 2026. The existing integration checkout is [join](../../../join). Reference commit `a7922be8`. [Plan](plan.md) · [Input cases and earlier report](../../hono-novu-14/diagnosis.md)

## What can reach the agent

The old release-pinned claim stays withheld. For a live personal trial with a review quote and an exact file scope, MEX may instead point to a current document. It rechecks the usual lease and entry evidence, needs the version marker in the source read, checks that read against disk, requires the document to mention both release numbers and a function in that read, and requires one full sentence of eight words or more to agree with the review. It sends a checkout-relative location with the function name. It does not send the original instruction, a source quote, an assertion about the current release or a block. This is specific to a live file read. Plain recall, hand-in and the rule selectors still suppress unverified release instructions.

Scope is deliberately narrow. Only two unambiguous ascending `vN` major versions qualify. Less literal paraphrases, wrapped lines, ambiguous documents and many valid changes stay silent. There is no semantic proof the review is still universally true. The location identifies a current passage, and the agent still has to read and interpret it.

## Evidence

The independent fixture exercises a Python-format migration and both Claude Code and Codex adapters using native test inputs. It failed before implementation and passed afterward. Controls include a current read of a different file, an edit, an incomplete or outdated read, a document already visited in the batch, a passage that moved or reversed, expired lease, failed evidence, ambiguous version pairs, quoted examples and stale or missing context.

[Replay](replay.mjs) makes isolated copies and verifies that every saved entry file remains byte-identical. It uses the frozen CLI to prepare the index and the respective hook to check and replay 20 read scenarios and 6 edit/control scenarios, with no background work or model calls. [Comparator](compare.mjs) checks paths, tasks, edit inputs, read digests, hook success, denials and visible context after receipt IDs are normalized. The public repositories and original notes are read-only inputs. The original recent decision expires independently of the files, so an old replay can stop emitting the locator after lease expiry.

The original executable reproduced every archived message. The first implementation changed exactly one of 136 native event outputs. The revised build with stricter controls recovered the same locator. During simultaneous native suite execution, that replay also saw a Windows `start-unrecorded` marker on an unrelated SessionStart in the Hono contribution scenario (1,283 ms startup). Its guidance was unchanged, but the start receipt was missing. The strict comparator therefore failed, and the full traces remain in [stageNew2](stageNew2-candidate-hono/traces.json). This run alone cannot attribute the startup behavior to a particular cause.

The [sequential repeat of the revised build](stageNew3-comparison.json) passed the same strict comparison with no missing start receipts. Across both repositories, 25 of 26 scenarios and 135 of 136 hook events had identical visible text after normalization. Only the signed-cookie read changed. The Hono receipt now records a replacement pointer with a budget of 57 tokens. The independent replay estimator counted an increase of 62 tokens including framing. Both estimates concern one event. There were no additional denials. The [Hono](stageNew3-candidate-hono/traces.json) and [Novu](stageNew3-candidate-novu/traces.json) runs each verified the original notes byte for byte.

## Native checks

The independent hook test failed on both adapters before implementation. The focused test selection then passed, including the independent fixture, eleven negative passage checks and existing release/hand-in tests. The first complete package run inside the Windows sandbox failed on temporary file renames, denied hard links, shell paths and timing-sensitive behavior. Running `go test ./delivery -count=1 -timeout=20m` outside that sandbox passed the entire package in 249.327 seconds. `go vet ./delivery`, `gofmt -l` on the changed files and `git diff --check` passed. No product hook timeouts or test assertions changed to obtain this result.

## Files

- [Locator and checks](../../../join/native/delivery/compatibility.go), [bounded source reads](../../../join/native/delivery/document_twin.go), [version guard](../../../join/native/delivery/verdict.go) and [receipt handling](../../../join/native/delivery/pack.go).
- [Independent cases](../../../join/native/delivery/compatibility_test.go) and [shared test fixture](../../../join/native/delivery/moments_test.go).
- The useful passage in the pinned [migration guide](../../hono-novu-14/hono/docs/MIGRATION.md#L98) explains that a value signed under one name no longer verifies under another. The earlier paired learning run had this context, but the original delivery suppressed the entire note. Coding outcomes remain unmeasured for this case.
