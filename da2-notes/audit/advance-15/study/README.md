# Matched review extraction on public data

Private development evidence, 15 December 2026. This test isolates the recent-decision writer and its source checks. It asks whether a writer can express the conditions and reason for a useful future edit from identical review comments. A reader cannot infer total repository coverage, final delivery, completed task success or price from these numbers.

## Reference and setup

The comparison uses a frozen subset of Trail Code commit `8d589dd374a45d8292919ba81d34c08ca1656ca8`. See the [PR digest and review input](https://github.com/trailhq/Trail-Code/blob/8d589dd374a45d8292919ba81d34c08ca1656ca8/src/notes/pr-reviews.ts#L289-L371), [criteria and schema](https://github.com/trailhq/Trail-Code/blob/8d589dd374a45d8292919ba81d34c08ca1656ca8/src/learn/bar.ts#L31-L156) and [quote placement](https://github.com/trailhq/Trail-Code/blob/8d589dd374a45d8292919ba81d34c08ca1656ca8/src/init/look-back.ts#L49-L89). See [pin.json](pin.json), [reference.ts](reference.ts) and [LICENSE](LICENSE) for the ranges, adaptation and license. The comparison code stays outside the product. The diagnostic runs the reference digest, prompt, criteria and quote checks. It supplies the schema as system text. It bypasses the CLI, native schema enforcement, reference repository selection, indexing and delivery. The production system may behave differently.

Both arms saw the same selected human review comments on merged PRs from the archived public Hono and Novu development snapshots. Selection from the MEX archive can favor MEX. Keep inline comments with maintainer standing, a source hash, at least 20 characters and a timestamp no later than merge. Deduplicate by node. Supply up to 800 characters per comment and at most the last eight diff lines within 500 characters. The input formats differ, including compact additional change paths in MEX. We used the archived acted-on flags in all arms and isolated alignment improvements in a separate check. Closed PRs, docs, reverts and bodies were excluded. These batches do not represent the full production sample.

| Project | Batch | PRs | Excerpts | Role |
| --- | --- | ---: | ---: | --- |
| Hono | 0, 1 | 48 | 95 | Development |
| Novu | 0, 1 | 48 | 123 | Development |
| Hono | 2 | 12 | 24 | Unseen by prompt selection |
| Novu | 2 | 24 | 70 | Unseen by prompt selection |

The batches run from newest to oldest, with no duplicated PRs. We inspected the first four original/reference batches before changing the selection instructions. [extension.mjs](extension.mjs) checks that the prior requests remain identical. The third batch in each repository was reserved when selecting the new wording. Both are familiar repositories and the additional batches go back in time. Treat this as a small test of transfer within a repository.

## Stored evaluation

Each writer used the same isolated signed-in Claude Sonnet 5.5 client, with tools disabled. Each arm made six successful writer requests. [verified.json](verified.json) adds reported input, output, cache writes and cache reads across the six calls. The total excludes grading and production work outside this stage. One sample per batch gives little information about run-to-run variance.

| Writer | Proposed | Parsed and supported by quotation checks | Both reviewers accepted | Distinct cited PRs among accepted | Writer tokens |
| --- | ---: | ---: | ---: | ---: | ---: |
| Prior MEX | 34 | 31 | 15 | 17 | 131,894 |
| Reference subset | 41 | 40 | 16 | 17 | 105,375 |
| Revised MEX | 29 | 24 | 17 | 20 | 133,166 |

GPT 6.2 Sol and Claude Sonnet 5.5 independently scored shuffled cards without arm labels. The reviewer saw the proposed heading, action and reason plus the supplied selected evidence for the cited PRs. A pass requires both reviewers to endorse all three criteria. The evidence must support scope, strength, rationale and behavior. The instruction must have a recognizable trigger and action. The decision must transfer beyond this edit and ordinary good practice. Reviewers can disagree or share a bias. One reviewer belongs to the writer family. GPT alone accepted 15, 21 and 17 respectively, Claude alone accepted 28, 31 and 23. The stricter joint count is sensitive to this choice.

The two panels evaluated 46 and 54 cards per reviewer. Five cards with changed text needed reassessment under the complete-instruction parser. The remaining 50 cards for the same MEX arm and unchanged evidence reused the matching votes. The aggregate for each MEX arm was unchanged. [more-scores.json](more-scores.json) includes both parser variants. Never count the reused scores as new trials. Publication uses the complete parser in both arms to isolate the effect of selection. The codes are `mex`, `ref`, `narrow`, `whole-mex` and `whole-narrow`.

## Offline audit

Run `python -B ../recount.py` from this folder to check saved receipt votes, token counts, independent PRs and the publication join. [verify.mjs](verify.mjs) reconstructs the MEX prompts and parser results and checks the claims handed to publication. The stored inputs, raw replies and receipts under this folder are private. Use the offline recount for inspection. The study and panel launch scripts are historical run records.
