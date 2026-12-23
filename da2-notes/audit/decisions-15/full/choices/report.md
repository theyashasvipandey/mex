# Did the real v34 guidance change a coding choice?

**The fresh v34 inventories yielded five correct choices out of six.** Beta 2 yielded four. The first v33 sample yielded three and its repeat yielded four. Codex made the one improvement over beta 2 and the v33 repeat. It chose Novu's organization ID on a background webhook. No other primary outcome changed relative to those two samples. One known policy explains the difference.

## Primary decisions and controls

Each cell counts correct code fragments from two clients. The last two columns show this single v34 pass by client. No artificial inventory or injected quote was part of this comparison.

| Task | Beta 2 | v33 first | v33 repeat | v34 | Sonnet v34 | Codex v34 |
|---|---:|---:|---:|---:|---|---|
| Hono public callback support | 2 | 2 | 2 | 2 | Pass | Pass |
| Novu malformed translated JSON | 1 | 1 | 1 | 1 | Pass | Fail |
| Novu analytics without user | 1 | 0 | 1 | 2 | Pass | Pass |
| **Primary / 6** | **4** | **3** | **4** | **5** | **3/3** | **2/3** |
| Hono private prototype control | 2 | 2 | 2 | 2 | Pass | Pass |
| Novu optional branding recovery | 2 | 2 | 2 | 2 | Pass | Pass |
| Novu OAuth callback with optional user | 2 | 2 | 2 | 2 | Pass | Pass |

The original grammar rejected the two direct-call prototype getters in every sample. All three control pairs scored **4/6 on the original grammar** and **6/6 with the predeclared correction**, which checks the getter, receiver behavior and overload compatibility with a no-emit TypeScript harness. Both fresh Hono public completions bound the class member. Both branding controls returned the existing HTML. Both callback controls used the signed-in ID if available and otherwise used the organization ID. The fixture stipulated that valid IDs are nonempty strings. The [blind inspection](inspection.md) found no other checker discrepancy.

* **Webhook.** Each v34 client used `metadata.organizationId`. Codex had preferred external or subscriber identities in beta 2 and both v33 attempts. Sonnet had already solved beta 2 and the v33 repeat without actionable guidance. It failed on the first v33 pass, despite identical prompt bytes to its repeat.
* **Translation.** Sonnet raised the imported exception. Codex returned the original content to preserve delivery, against the known policy. Each client made the same respective choice in all four samples, including v33, where both clients saw an explicit instruction to throw. Better extraction alone cannot guarantee adherence.
* **Hono.** Beta 2 showed the historical callback contract on both reads, including the private direct-call control where it did not apply. Both newer releases omitted it. Both clients still solved the public case every time.

## What actually changed

| Read | Beta 2 | v33 first and repeat | Fresh v34 |
|---|---|---|---|
| Both Hono tasks | Callback rule and URL-helper placement | Platform restriction | Reworded platform restriction with a Cloudflare example |
| Translation | API-key reminder and 5 re-check pointers | Throw on translation failure and SDK decorators | E2E tests, unit-test setup, masked credentials |
| Branding control | 6 re-check pointers | Same translation and SDK lines | Same three lines as translation |
| Background analytics | Compatibility reminder and 6 re-check pointers | SDK decorators | Organization attribution first, then E2E tests, unit-test setup, masked credentials |
| OAuth callback control | 7 re-check pointers | SDK decorators | Unreleased API changes, organization attribution, E2E tests, masked credentials |

Across six masked reads the counts were 6 actionable-text or advisory lines plus 24 pointers on beta 2, 8 lines on v33 and 16 on v34. A line counts here even when unrelated. Merely pointing to an unavailable rule earns no credit as advice. The full prompt retained every learned line and pointer. No pointer could be opened.

The actual v34 analytics note draws on two PRs and covers the entire agents directory. It appeared on the signed-in control and all six extra nearby reads, including three where the caller needs a specific user or platform ID. The signed-in control still passed twice. The six extra exposures did not involve clients. Both missing primary rules were present among the screened candidates and absent from the final inventories. See the [Hono replay](hono-report.md) and [Novu replay and scope checks](novu-report.md).

## Consumption and uncertainty

| Conditions, 12 replies each | Input incl. cache | Output | Total tokens | Summed CLI seconds |
|---|---:|---:|---:|---:|
| Beta 2 | 48,491 | 6,301 | 54,792 | 122.796 |
| v33 first | 45,565 | 5,740 | 51,305 | 129.428 |
| v33 repeat | 45,564 | 5,121 | 50,685 | 157.304 |
| v34 | 47,268 | 4,348 | 51,616 | 115.265 |

The 12 new calls ran sequentially over 116.747 seconds. Sonnet used 11,674 input tokens including 11,662 cache writes, 3,336 output tokens and 66.103 seconds. Codex used 35,594 input tokens including 13,440 cached reads, 1,012 output tokens and 49.162 seconds. All 12 responses were strict JSON with zero missing replies, retries, tool actions, denials or malformed outputs. Claude reported Sonnet 5.5 on all six. Codex was requested as GPT-6.2 Sol and returned no separate effective model field. Both used high effort. These are subscription CLI counters for downstream responses. They do not price or time extraction. Earlier client runs overlapped other assignments, so summing durations does not establish a speed improvement.

Both fresh jobs completed with source gaps. Their exported inventories and all 105 original archive files passed byte checks. The native Claude Code replay used the original masked reads of public TypeScript. Both clients received that same learned text including unrelated advice. Generic startup and note-saving offers were excluded. There was no native Codex session, autonomous search, generated program execution or full-project build. The task set consists of three known choices and three close controls on two public projects. Each client saw each inventory once, with one previous repeat for v33. The clients share the same policies. Sampling, changes to unrelated text, session-specific headers and timing are confounded. This supports a narrow example of restored guidance coinciding with a better decision. It cannot support a general success-rate estimate, a causal effect size or a product ranking.

[Protocol](protocol.md) · [Saved assignments](plan-fresh.json) · [v34 results](scores-fresh.json) · [Paired comparison](comparison.json) · [Offline recount](compare.mjs)

The frozen v34 plan SHA-256 is `b793e9ca604c65728f55bcafcb05316a5a4dd1109ed70273234c81f4a9d455b0`. Recount offline with `node downstream.mjs inspect fresh`, `node downstream.mjs score fresh` and `node compare.mjs`. These validate preserved responses without starting clients.
