# First-read filtering of recent decisions

The original Novu full job saved a personal unconfirmed review decision as `**`. The normal path for broad trial rules already checks topical evidence. The separate recent-decision path accepted any first read within the scope and the session then counted that decision as delivered. This accounts for a masked-credential reminder on every unrelated Novu scenario.

The refinement checks only reads of active, personal, trial, review-derived recent decisions with blanket scope, no explicit trigger and no practice. When the advice names an identifiable lower-camel or snake-case token, or spells out a call, it looks for the name as a whole identifier on this tool input or a separate topic using the existing broad-trial matcher. A documentation mention alone is insufficient. The code excludes the API from the fallback phrase match to avoid partial-symbol matches. Existing scope, lease, evidence, status, retirement and deduplication gates still apply. No changes to explicit scopes, edits, team or confirmed decisions, recall, or ordinary learned rules.

## Relevance after the replay

The [separate blinded review](../../judge/post-review-scores.json) completed after this technical audit. The extra authentication reminder did not apply to the generic validation task. The permissions reminder applied to endpoint access checks but both source reviewers had flagged an omitted exception. With the prior grades preserved, the number of tasks with relevant guidance remained at 7 of 20 and unrelated lines fell from 22 to 13. A fresh grade of every distinct line found 24 and 15 unrelated lines respectively. The number of tasks with relevant advice from a passing entry remained 2 of 20 either way.

## Observed results

The independent invoice test reproduced premature delivery before the change on both native Claude Code and Codex event forms. It passes after the change, including an independently worded topic, unrelated and partial-symbol reads, an edit, an expired lease and a failed evidence check. The complete three-package Go delivery suite passed serially. The main package took 416.576 seconds. The entries and ranking packages took 0.440 and 0.086 seconds. Static vet, gofmt and diff checks were clean.

The first revised offline run compared both original full-job inventories with the new binary. The 27 Hono and 39 Novu notes remained byte-identical. The CLI and both hook binaries were pinned. The exact prompts, file digests, edit payloads, event orders, and checkout revisions match the first v34 run. Original and new replay traces remain untouched.

| Measurement | Original v34 | Refined hook |
| --- | ---: | ---: |
| Hono learned lines across ten reads | 6 | 6 |
| Hono post-start estimated tokens, ten reads | 732 | 732 |
| Novu learned lines across ten reads | 24 | 16 |
| Novu reads with any learned line | 10 | 6 |
| Novu post-start estimated tokens, ten reads | 1,951 | 1,378 |
| Novu masked-secrets line across all 14 scenarios | 14 | 0 |
| Pre-edit denials, six edit/control scenarios | 0 | 0 |

All 62 Hono event texts were unchanged after normalizing receipt markers. The migration pointer remains. Of the 74 Novu events, 60 were unchanged and 14 post-read batches differed. Post-start estimated tokens fell by 573 over ten Novu reads and 252 over four edit sequences. These are replay estimates, separate from actual model usage or pricing. One original Hono start was unrecorded, the revised Hono run recorded all starts. Novu had one unrecorded start in each build, tracking at 737 ms originally and subscriber at 2,981 ms after the change. All hook processes returned success with parseable output and no stderr.

The initial strict [comparison](stage-comparison.json) failed on seven additional text differences, retained in [the original log](stage-summary.log). The subsequent [receipt audit](receipts.json) read the four stores in immutable mode. All 14 removed lines correspond to the same masked-secrets decision. All other previously delivered claims and their order survived. The ordinary 200-token trial budget restored 13 existing PR attribution labels in seven events. Five events had only restored attributions in addition to the target removal. Two also delivered previously withheld advice. Subscriber added the permissions check on OAuth-accessible endpoints. Trigger added the restriction on authentication details in generic use cases. Both already had `held-back` records with `moment-budget` in the original run at 33 tokens each. Both were given at 42 tokens including attribution after this change. No permission decisions changed. These two additions require independent relevance assessment.

The separate [Novu positive](stage-v34-novu/positive.json) asked about handling credential fields, visited an unrelated contribution guide and read the real implementation twice. The revised hook delivered this decision once on the first matching source read. Its underlying advice has a known missing exception. This test says where that text would appear and does not validate the text. These are known inputs, with no model-driven actions or held-out judgments. Matching remains lexical. Ambiguous names can escape the filter and a related file without a corresponding symbol or topic may wait until edit. The first post-edit delivery path remains unchanged.

## Artifacts and reproducibility

[Plan](plan.md), [original failing test](baseline-test.log), [focused results](focused.log), [serial package run](complete.log), [offline replay](replay.mjs), [strict comparison](compare.mjs), [follow-up audit](receipts.py), [Hono](stage-v34-hono/mechanics.json), [Novu](stage-v34-novu/mechanics.json). New runs require a distinct stage name and fresh output directories. The comparison intentionally asserts zero additional content changes to expose even budget substitutions. The receipt audit is a separate post hoc analysis of the first paired run. The original lease uses wall-clock expiry. No resets or changes to the lease were made.
