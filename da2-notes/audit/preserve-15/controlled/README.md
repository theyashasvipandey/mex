# Controlled writer comparison

This private development check compares the Beta 2 writer and grouping from 0c998ca5 with the v35 writer and grouping. It includes 882 fixed observations from the earlier v33 run, in original order within each project. Hono supplies 225, Novu 399, InsForge 235 and Paparazzi 23. Both writers use GPT 6.2 Sol high, the same repository revisions, no prior rules and no new harvesting. Grouping, prompt content, context passed to the writer and the resulting number of calls may differ. The two arms share observation inputs and downstream checks. They measure those writer and grouping changes together.

The writer snapshot, request order, inputs, prompt digests and supported runtime source files are frozen in `plan.json` and `source.json`. The plan digest is `ea558322f14d547f586874dc72ec770333cab77e8ad3c4875ec1ef7afb01755f`. No historical receipt qualified for reuse. The 15 new requests comprise 6 Beta and 9 v35 requests. The writer forecast was roughly 681,000 tokens, or $2.02 using the private development reference rates. The actual subscription usage comes from receipts. A reference price does not indicate account charges.

The stage ledger counts raw norms, parser and deduplication losses, proven drafts, routes and candidates. Beta's prompt explicitly permits multiple sentences. Its main score uses the current parser with just the corresponding text format allowance, with strict v35 counts alongside it. Verification uses the pinned tree and current safeguards. The stage ends before pattern generation, the model filter, repair, publication and delivery. A proposal marked active here can still fail later. The comparison makes no claim about final product quality or unseen repositories.

## Offline commands

Run from this directory with Node supporting TypeScript transformation and module hooks. After the writer collection completes for a project, the following commands prepare and verify its stage report and independent blind grading plan.

```powershell
node --no-warnings --experimental-transform-types plan.mjs verify
node run.mjs status
node --no-warnings --experimental-transform-types score.mjs inspect
node --no-warnings --experimental-transform-types score.mjs score insforge
node --no-warnings --experimental-transform-types score.mjs verify insforge
node judge.mjs plan insforge
node judge.mjs verify insforge
node judge.mjs status insforge
```

Replace `insforge` with `paparazzi`, `hono` or `novu`. Omitting the project runs all four offline. A stage requires all its writer replies. A final paired verdict requires all its judge replies. While requests are outstanding, use `inspect` or `status`.

`node judge.mjs smoke` rechecks all four historical both-pass and weak totals against the earlier 38 judge receipts. It also verifies deterministic plans and malformed-answer handling on archived fixtures. It makes no new requests. The historical 230 cards with expanded passages give a rough forecast of 216,000 Codex tokens and 197,000 Claude tokens. The estimates include roughly 72,000 and 51,000 tokens respectively for InsForge and Paparazzi combined. Actual calls and token forecasts for each new pool are printed by `plan`. They depend on the retained evidence and grouping.

## Subscription calls

Only the following explicit commands start model clients. Use them only when separately authorized. Each request receives a fixed instruction and input, starts with an empty working directory and runs with tools disabled. The environment allowlist excludes provider keys and tokens. The writer has two disjoint shards. If already running or complete, inspect status before taking action.

```powershell
node run.mjs launch 0 2 --authorize
node run.mjs launch 1 2 --authorize
node judge.mjs run insforge codex --authorize
node judge.mjs run insforge claude --authorize
```

Each judge family has independent keys, order and batches. Both families can run separately. Each project needs one process per family. Returned grades are retained, including incomplete verdicts. A retry after an empty failed judge transport uses a separate numbered attempt and the same input. Inspect any failure before retrying. Writer directories are single-use.

## Grading and verification

```powershell
node judge.mjs score insforge
node judge.mjs check insforge
```

Once all projects are complete, omit the project on both the writer and grading score and verification commands to generate and validate the all-project summaries.

The two judges receive the identical December 15 controlled rubric for support, actionability and concrete alternatives. GPT 6.2 Sol high and Claude Sonnet 5.5 high assess the pooled anonymous proposals, including pending ones. Byte-identical cards share one judgment per family and are restored to each arm afterwards. No historical scores are reused. Both judges must mark a proposal supported and actionable for it to pass. The weak count records at least one overreach or contradiction flag. Missing or malformed answers receive no pass, with invalid and extra responses reported separately. Duplicate and PR coverage metrics describe redundancy and reach, not a complete census of learnable decisions.

Evidence includes the exact frozen observation quote with whitespace normalized, plus the complete screened text whenever available. All Hono and Novu sources join by ID, matching node when present, source hash and quote. Recent sources are verified against their matching source nodes or documents. InsForge and Paparazzi lack corresponding full screened review archives. The development dumps yield 4 and 5 exact source digest matches respectively. The literal quote itself matches the full source hash for another 34 and 3 observations. The remaining 197 and 15 have quote-only evidence. No inferred rationale, historical grade, generated observation text or guessed source is sent. The `partial` and `goodPartial` counts show how many entries and passes relied on at least one quote-only observation. A screened excerpt may be shorter than the original online source.

`<repo>-stages.json` contains the row-level stage ledger. `<repo>-judge.json` binds files, anonymous evidence and assignments. `<repo>-verdicts.json` contains the linked verdicts, individual provenance, costs and summaries. `summary.json` and `verdicts.json` cover all projects. Digest sidecars and immutable file checks detect changes. These files remain private.
