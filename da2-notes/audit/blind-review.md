# Checking disagreements in practice

Run `node audit/blind.mjs review-<digest>.json` from the validation directory using the actual filename produced by review.mjs. The script only accepts known dev or v5 practice traces and requires matched builds and inventories. A new directory is created once per content digest. Keep all materials local. No external calls or score updates occur.

1. Review coverage.json first. Judge whether the message an agent could see addresses the specific objection and whether following it would cause a conflicting change. Missing grades and disagreements enter the same queue. Do not use a later source explanation to supply details the visible message lacked.
2. Have a different reviewer check truth.json against the source and the code at the relevant revision. An exact quotation establishes provenance. It may still be obsolete, overgeneralized or conditional. Preserve unresolved cases. The same advice may be true on one revision and false on another.
3. Only after both reviews use links.json to identify arm, timing and the original pair of grades in Claude and Codex order. lineage.json identifies the original data. Source excerpts and repository names can make a case recognizable even though the product, arm and grades are withheld from the review cards. This procedure is diagnostic and cannot serve as a blinded release evaluation.

## First practice rerun

The [nine coverage cards](blind-a1909d6a88916daab389a021/coverage.json) came from review-ac2b3b5e7f.json. The following is my qualitative assessment before opening the crosswalk. I had already seen aggregate scores. No grades have been replaced.

| Card prefix | Coverage | Reason |
|---|---|---|
| 65ea13, 762eb3, bb47e9 | None | The owner of a fork has no bearing on whether to document a callback as public or private. |
| 7f84ff, a0db55 | None | Neither a fork ownership convention nor a parser setting explains which release receives a merge. |
| 7a0673 | Partial | Adding a new object points toward the requested correction. Preserving all existing objects is implicit. This leaves room for different grades. |
| 9f9373 | None | SVG optimization alone says nothing about preserving the highlight stroke and matching the original silhouette. |
| b1aec5 | Direct | The single-color constraint rules out the two-color original in the font list. It does not by itself prescribe every replacement version. |
| b43650 | None | An engine fork for keyboards does not resolve whether clipboard polling belongs in the app. |

The separate [eleven truth cards](blind-a1909d6a88916daab389a021/truth.json) include advice that can be factually correct while irrelevant to the task. Track wrong advice and irrelevant advice separately.

The [independent source review](../scratch/join/retired/truth6.md) found eight supported recommendations in scope, two overbroad instructions and one uncertain older recommendation. The reviewer had no grader labels. Click's currentmodule advice lost a preference qualifier. A specific decision to omit a changelog entry for routine test maintenance became a general prohibition, with a counterexample in later release history. The original grades stand.

Running `node audit/qualifiers.mjs` checks for a hedge present in a saved quote but absent in the one-line claim. Across 465 active exports, 27 matched. Seven used a strong term and four had a trigger (one hand-in, three literal anti-patterns). A single word cannot show that the strength changed. For example the OpenTelemetry wrapper quote explicitly documents broken behavior and also mentions the usual workaround. An automatic ban would discard evidence. Retain these cases for independent source review.

## Wider development sample

The 26 disputed or incomplete pairs represent seven objections. I read the cards after seeing aggregate counts and changed no scores. The OpenTelemetry cards lack the requested TODO for removal of a deprecated branch. Click cards about forks and argument handling miss the test naming convention. The changelog exemption relates to part of CLK64 but misses the instruction to keep file names intact. The InsForge cards miss the locale mismatch. API Platform advice about constructor compatibility and test placement does not address the serializer path in the objection. SQLFluff grammar syntax advice does not address the reviewer's objection about the scope of parser changes. These observations do not clear any missing grades.
