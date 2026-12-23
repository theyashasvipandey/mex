# Controlled checks on Learn Deeper

15 December 2026 · Private development evidence · [Full product comparison](C:/Users/yasha/MEX/reports/Learn%20Deeper%20decision%20audit.md)

## Writing from identical evidence

I started after sorting. I kept 225 Hono, 399 Novu, 235 InsForge and 23 Paparazzi observations and their order fixed. Six requests per version went through the same GPT-6.2 Sol high writer. The revised prompt asked for recurring choices across PRs and independent decisions with an explicit action, reason, condition and exception where supported. Both checks were in the same request. A narrow exception allowed a maintainer’s own explanation in a merged PR to be considered against specific live files.

I kept the same code and quotation checks around the writer where possible. A separate replay of the parser changes alone produced no increase on the new writer answers. On six archived Novu answers it accepted two more drafts out of the previous 84. Both bundled actions, so I counted neither as a proven gain.

A separate GPT-6.2 Sol session and Claude Sonnet 5.5 each saw shuffled evidence cards without version labels. Both had to find the advice supported and actionable. The next column applies one pass of the existing Sonnet filter to every candidate. Earlier notes, personal defaults, pattern generation, repairs and publication were excluded. Missing verdicts earn zero. A passing entry can still repeat another idea. The table counts entries.

| Project | Before filter, v33 | Before filter, revised | After filter, v33 | After filter, revised |
|---|---:|---:|---:|---:|
| Hono | 13 / 24 | 19 / 26 | 7 / 11 | 8 / 11 |
| Novu | 37 / 50 | 46 / 61 | 22 / 28 | 28 / 34 |
| InsForge | 33 / 48 | 41 / 49 | 16 / 26 | 19 / 25 |
| Paparazzi | 1 / 3 | 1 / 3 | 0 / 1 | 0 / 0 |
| **Total** | **84 / 125** | **107 / 139** | **45 / 66** | **55 / 70** |

Both the count and fraction increased here. The filter retained ten more useful entries. Six came from Novu, three from InsForge and one from Hono. Paparazzi supplied no positive evidence after filtering. After filtering, entries flagged for overreach or contradiction by at least one reviewer fell from 18 to 11 and both reviewers flagged 10 then 5. Passing entries backed by multiple PRs rose from 16 to 19. Distinct supporting source IDs among passing entries rose from 64 to 80. These are proxies for coverage. We do not have a complete list of learnable decisions.

The compact alternative kept 55 useful entries from 69 after filtering at lower writer cost, but it reduced pre-filter useful multi-PR entries from 40 to 20 and never beat 84 useful entries before filtering. The combined prompt without local passages retained 53 from 69. The more permissive five-file approach retained 57 from 73 but added an analytics reminder on three unrelated reads. I rejected it. The choice between 53, 55 and 57 is especially uncertain. On 34 identical Novu cards across two variant evaluations, reviewers jointly passed 24 once and 22 on another pass.

The revised six successful writer requests reported 173,388 tokens against 185,457, including cached input. Their summed durations were 1,397 and 1,564 seconds. Two earlier Hono transport timeouts returned no usable usage accounting. Those attempts are excluded from both sums. Only one response per changed request was evaluated. Five of the six final requests reused byte-identical inputs and captured replies from the combined prompt. All four repositories were development inputs.

[Original plan](C:/mex-test-tmp/da2/audit/decisions-15/writer-protocol.md) · [Decision criteria](C:/mex-test-tmp/da2/audit/decisions-15/mix-protocol.md) · [Scope refinement](C:/mex-test-tmp/da2/audit/decisions-15/linked-protocol.md) · [Counts](C:/mex-test-tmp/da2/audit/decisions-15/counts.json) · [Recount](C:/mex-test-tmp/da2/audit/decisions-15/counts.py)

## Would remembering a decision change the code?

On a Novu background webhook with no signed-in user, an agent had to choose among plausible identities. The historical decision in [PR 11403](https://github.com/novuhq/novu/pull/11403) supported the raw organization ID. The task omitted the analytics product names and the earlier system placeholder. I added just the recovered personal trial to a copy of v33’s 32 notes. The native Claude Code hook produced the guidance. Two independent CLI clients were then given that text and the same masked code, without tools. These were small coding decisions. Full issue resolution remains unmeasured.

| Identity choice | v33, first | With reminder, first | v33, repeat | With reminder, repeat |
|---|---|---|---|---|
| Claude Sonnet 5.5 | Prefixed organization | Correct | Correct | Correct |
| GPT-6.2 Sol | Other identities | Correct | Other identities | Correct |

**The webhook result went from 1/4 to 4/4.** The signed-in callback stayed correct in all eight responses. All control fragments passed with the predeclared TypeScript getter check. The original grammar-only test rejected two valid getter implementations per six controls in every arm. Across the three main tasks, the total went from 7/12 to 12/12. Two of those gains came from a translation task where the only input change was an opaque message identifier. I assign no credit for those two. The Hono callback was correct even without the extra history.

The replay used a recorded Beta 2 source observation for the same PR body and URL, since the previous v33 job never saved this trial. A [second check using only v33 inputs](C:/mex-test-tmp/da2/audit/decisions-15/behaviour/measured/clean-receipt/report.md) verified that a new publication with the same support would record its own check. There was no live PR recheck for the isolated replay. Six further reads tested where the reminder appeared. Requiring both identifiers on a short call or assignment reduced unrelated reminders from 3/3 to 0/3, while relevant reminders fell from 3/3 to 2/3. Subscriber setup was the miss. The earlier five-file version also differed in wording. No coding client saw it.

[Earlier comparison with Beta 2](C:/mex-test-tmp/da2/audit/decisions-15/behaviour/measured/report.md) · [Hook exposure](C:/mex-test-tmp/da2/audit/decisions-15/behaviour/measured/scope-report.md) · [Agent answers and limitations](C:/mex-test-tmp/da2/audit/decisions-15/behaviour/measured/retest-report.md)

## A useful pointer when the release is uncertain

The native hook keeps the old instruction hidden. A current source read and a live migration guide can now justify a link to the relevant passage. This requires a verified personal trial, matching scope, two explicit major versions, an API in the actual read and a sentence shared with the review. In 136 replayed events, exactly one output gained text. Hono’s signed-cookie read gained a pointer to `docs/MIGRATION.md:98`, costing an estimated 62 tokens including framing. There were no new denials. This measures visibility. Whether the pointer changes a real edit remains unknown. The [native audit](C:/mex-test-tmp/da2/audit/decisions-15/delivery/README.md) also records one missing startup receipt under concurrent load and the successful separate repeat.

## What happens when a job is interrupted

I found that a bounded Git search can return different example sites on a busy machine even at the same commit. For grading I verified captured request hashes and responses. Regeneration from scratch was not always byte-identical. New jobs save the filtered evidence for the same revision, draft list and prior rules inside the temporary job data. On resume the request can reuse those sites. The test simulates a failed publication and makes any second lookup fail. It succeeds only if the original evidence is reused. Independent fresh jobs can still retrieve different sites. Repeated Git file reads are also batched for these new jobs.

On a [paired read of two captured sets of drafts](C:/mex-test-tmp/da2/audit/decisions-15/reads-1797284214695.json), Hono’s 26 drafts produced identical prompts using 81 individual reads or six batches plus one individual read. Gathering the evidence took 19.0 and 8.0 seconds respectively. Novu’s 61 drafts also produced identical prompts using 129 individual reads or eight batches plus one individual read. These took 33.5 and 14.9 seconds. Each comparison was run once, with the order reversed across projects. The counts are calls to the pinned-tree reader. A single batch can use more than one Git subprocess. The worker timing in the full report includes different upstream and downstream work.
