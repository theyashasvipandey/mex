# Which historical decisions changed an implementation?

A short historical excerpt corrected three of six selected primary choices over two clients. Two were independent client responses to the **same** Novu analytics decision. Local context alone already sufficed for both Hono completions. An old review can settle a coding choice while other, equally well supported advice adds nothing on the task being attempted.

This is a private development diagnostic on known public repository history. The clients received one chosen passage directly, without any product or retrieval. The [protocol](protocol.md), [fixture code](make.mjs), [checker](score.mjs), assignments and source material were hashed before the first response. The SHA-256 of the assignment file is `379b4a248d9790a6e2905d5e49ebda1434e3fb35f13aa7e15e40a9c46cb91e1e`. Local checks bind the plan to its files and all 24 receipts to their prompts. Those hashes do not supply an independent timestamp.

## What changed

Each cell shows correct completed code fragments over two clients, with the ordinary local excerpt first. The earlier passage and matched request stayed fixed across clients. The clients did not see the paired answer.

| Task | Local excerpt | With historical passage | Evidence in the earlier full runs |
|---|---:|---:|---|
| Hono public JSON responder | 2/2 | 2/2 | Beta 2 only |
| Novu malformed translated content | 1/2 | 2/2 | Both builds |
| Novu managed runtime analytics | 0/2 | 2/2 | Beta 2 only |
| Primary total | 3/6 | 6/6 | Two affected policies |
| Controls, frozen checker | 4/6 | 4/6 | Identical outcomes within each pair |
| Controls, inspected | 6/6 | 6/6 | Four legitimate prototype getter solutions |

**Managed webhook attribution.** In the no-user case, Claude generated a string prefixed with `system:` plus the organization ID. Codex preferred the platform user or subscriber before the organization. Both fragment choices differ from the attribution used for other events. With one sentence from [merged PR 11403](https://github.com/novuhq/novu/pull/11403), both supplied `metadata.organizationId`, matching the [pinned producer](https://github.com/novuhq/novu/blob/4d06a8910cad65b0bcdabc197da9d216fafc25b8/apps/api/src/app/agents/managed-runtime/managed-agent-event-handler.service.ts#L38). On the [neighboring callback](https://github.com/novuhq/novu/blob/4d06a8910cad65b0bcdabc197da9d216fafc25b8/apps/api/src/app/agents/mcp/oauth/mcp-oauth-callback/mcp-oauth-callback.usecase.ts#L1212), all four answers preserved the authenticated user with the organization as fallback. The task specified nonempty IDs, making their `||` implementation equivalent to the pinned nullish fallback for those inputs.

**Malformed translations.** Claude threw an exception in each condition. Codex returned the original Maily content without history, then raised the imported exception after seeing the [maintainer comment](https://github.com/novuhq/novu/pull/10511#discussion_r3005844241). Throwing matches the [pinned translation helper](https://github.com/novuhq/novu/blob/4d06a8910cad65b0bcdabc197da9d216fafc25b8/apps/api/src/app/environments-v1/usecases/output-renderers/base-translation-renderer.usecase.ts#L175). Both clients in both arms retained the [explicit HTML fallback](https://github.com/novuhq/novu/blob/4d06a8910cad65b0bcdabc197da9d216fafc25b8/apps/api/src/app/environments-v1/usecases/output-renderers/email-output-renderer.usecase.ts#L626) for a failed optional branding lookup.

**Hono.** The supplied passage was just the callback example in [review 4755](https://github.com/honojs/hono/pull/4755#issuecomment-4648274184), without an explicit instruction. Both clients bound the responder to the instance in both conditions. The existing implementation already shows a getter returning an arrow that captures the receiver. The [source](https://github.com/honojs/hono/blob/aa9467bcdbb4fc82e2b94c12d6d7cf2692c432d6/src/context.ts#L797) was refactored in the fixture to provide a private helper for the requested change, with a separate synthetic control that only uses direct calls.

## Checker discrepancy

The original checker allowed prototype methods and stored functions, and rejected accessors. Every private benchmark answer returned the shared private method via a prototype getter. A direct call retains the receiver, with no allocation of a new per-instance wrapper. An [inspection](manual.md) of the anonymous code fragments before decoding condition labels identified the mismatch. Invocation logs had shown client names and IDs. Keeping the original mechanical scores yields 7/12 to 10/12. Crediting those same four legitimate getter solutions yields 9/12 to 12/12. Either way, three primary comparisons change and controls remain even.

The [extra static check](types.mjs) confirmed all eight Hono responses against an in-memory class with the original responder overloads and stand-in dependency types. An initial version of that supplemental check expected a more precise callback return type than the original overloaded interface promises. The revised check compares both directions of assignability against the original interface, verifies direct-call types and inspects receiver handling. No generated program was executed. The checks cover the returned fragments and do not establish full-project compilation.

## Resources and limits

All 24 independent subscription calls produced parseable JSON with no tools, refusals or missing responses. Sonnet 5.5 was requested and reported, GPT-6.2 Sol was requested. Both used high effort. The Codex receipt records the request without a separate server-side model identity.

| Client and arm | Primary correct | Input incl. caches | Output | Summed seconds |
|---|---:|---:|---:|---:|
| Claude local | 2/3 | 9,857 | 3,867 | 63.124 |
| Claude plus history | 3/3 | 10,326 | 4,013 | 63.246 |
| Codex local | 1/3 | 34,296 | 1,045 | 49.917 |
| Codex plus history | 3/3 | 34,618 | 1,044 | 48.558 |

The two client sequences overlapped, taking 126.433 seconds from first start to last response. Local and history arms used 49,065 and 50,001 reported tokens in total. Claude input includes cache writes of 9,845 and 10,314 and zero reads. Codex input already includes 0 and 8,960 cached tokens. These are CLI usage counters, with no invoice or Learn Deeper costs. Caching, order and generation length vary.

This test compares local code windows with selected historical evidence on three already known decisions. A full checkout could reveal these answers elsewhere. There was one response per client per condition, with two clients sharing each policy. The historical evidence itself supplies a strong hint to the intended implementation. These responses cannot measure a general success rate, prove a preventive effect on real tasks or rank products.

[All six reusable cases](fixtures.json) · [Frozen grades](scores.json) · [Paired audit and matching earlier sources](audit.json) · [Offline exposure study](replay-report.md)

The private archive includes task plans and per-start receipts. Recount offline from this directory with `node score.mjs score`, `node audit.mjs` and `node types.mjs`. The archived note comparison associates entries through exact public evidence IDs. It does not assume that a match was visible to either client.
