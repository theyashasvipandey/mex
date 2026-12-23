# What changed after the first learned messages

**In a replay of three known choices with two clients, the old notes with the newer hook produced six correct decisions. The newer notes with the same hook produced three.** The mixed setup is a diagnostic. These results give a reason to check what the writer retains. They do not rank products or establish a rate of improvement.

## Results

Each cell counts fragments matching the policy out of two. The first and last columns are earlier runs with identical task and system text. The middle three columns are the new 36-response comparison.

| Requested change | Local excerpt | Beta 2 | a7922be8 | Beta 2 notes, a7922be8 delivery | Chosen quote |
|---|---:|---:|---:|---:|---:|
| Hono public callback support | 2 | 2 | 2 | 2 | 2 |
| Novu malformed translation | 1 | 1 | 1 | 2 | 2 |
| Novu webhook without user | 0 | 1 | 0 | 2 | 2 |
| Primary total / 6 | 3 | 4 | 3 | 6 | 6 |
| Primary Claude / 3 | 2 | 3 | 2 | 3 | 3 |
| Primary Codex / 3 | 1 | 1 | 1 | 3 | 3 |
| Controls, original checker / 6 | 4 | 4 | 4 | 4 | 4 |
| Controls, with prespecified getter check / 6 | 6 | 6 | 6 | 6 | 6 |

Relative to a7922be8 with its own notes, the mixed setup had three improved primary outcomes, three ties and zero regressions. Relative to beta 2, it had two improved primary outcomes, four ties and zero regressions. No control changed. The six new Hono direct-call control fragments used a valid prototype getter and passed the separate TypeScript check declared [before the runs](protocol.md). All 12 Hono fragments passed the no-emit check. The [blinded review](inspection.md) found no other discrepancies.

### Interpreting the differences

* **Attribution.** The mixed hook surfaced the conditional rule from PR 11403. Both clients used the raw organization ID on the background webhook and retained the user when present on the callback. With a7922be8's inventory Claude prefixed the organization ID with `system:`. Codex preferred platform and subscriber identities and also prefixed its fallback. The relevant decision was absent. Yet beta 2 Claude got this right with only a re-check pointer for that policy. We cannot assign every change to a specific reminder.
* **Malformed translation.** The newer hook rendered a clear instruction to throw under both inventories. Codex still returned the original content with the newer notes, citing delivery reliability. With the old notes under the newer hook it threw the exception. The old note named translation **parsing** explicitly, the newer one referred to translation failure generally. The surrounding advice and sampling also changed. This comparison cannot identify which detail mattered. Claude threw in every condition. Both clients in every arm kept the distinct fallback on optional branding failures.
* **Hono.** A callback reminder was visible with the old notes. Both clients were already correct from local context and remained correct without it. Seeing a supported rule and benefiting from it are different outcomes.

There was one response per client, condition and task. These are three known choices and their nearby controls, with two clients sharing each policy. A different random sample could change the tally. We did not estimate within-prompt variability. The two earlier arms were carried forward without rerunning. The tasks, sources and known baseline outcomes were inspected before this extension. This is unsuitable as a held-out benchmark.

## Protocol, scope and resources

The [archived exposure study](../replay-report.md) supplies native Claude Code responses to the task requests and masked TypeScript reads. Each invocation received the complete rendered learned blocks in event order, including irrelevant rules, headers and re-check pointers. Generic session context and note offers without learned guidance were excluded. The pointers could not be followed. Both clients received the same Claude text. This estimates bounded code choices with that text in the prompt. It omits native Codex integration, autonomous repo search, subsequent edits and full-project validation.

The [frozen assignments](plan-comparison.json) have SHA-256 `d49f2ac71f541fc14433be5feabf704b61a5540f51a1aaaaa3efe8a2a5b61762`. This binds local artifacts without a third-party timestamp. The [driver](downstream.mjs) checked exact task inputs, trace event order, source revision, exposure lines and pointer counts, receipt identity and prior scores. The [scores](scores-comparison.json) bind the 36 receipts by hash. Recheck offline with `node downstream.mjs inspect comparison` and `node downstream.mjs score comparison`. Both checks were repeated successfully.

All 36 new subscription calls returned strict JSON, with no tools, denied actions or retries. Sonnet 5.5 high was requested and the model ID reported on 18 calls. GPT-6.2 Sol high was requested on the other 18. Its client did not separately report the effective model. Wall time for this comparison was 181.478 seconds. Summed call time was 361.199 seconds with at most two concurrent calls.

| Client and arm | Input incl. cache | Output | Cache reads | Cache writes reported | Summed seconds |
|---|---:|---:|---:|---:|---:|
| Claude beta 2 | 12,304 | 4,971 | 0 | 12,292 | 66.928 |
| Claude a7922be8 | 10,684 | 3,704 | 0 | 10,672 | 59.513 |
| Claude mixed | 11,831 | 3,260 | 0 | 11,819 | 54.960 |
| Codex beta 2 | 36,187 | 1,330 | 13,440 | — | 55.868 |
| Codex a7922be8 | 34,881 | 2,036 | 13,440 | — | 69.915 |
| Codex mixed | 35,725 | 1,270 | 13,440 | — | 54.015 |

Total reported input plus output was 54,792 tokens for beta 2, 51,305 for a7922be8 and 52,086 for mixed. Different clients use different token counters. Input includes caches once. Output lengths and invocation order vary. These are consumption counters for downstream replies, with no price estimate or extraction cost. See the [earlier study](../report.md) for the local and chosen-quote resources.
