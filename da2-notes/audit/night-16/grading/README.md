# Blind note quality comparison

Private public-development evidence. Scripts use only Hono and Novu, frozen captures at commits `aa9467bc` and `4d06a891`. No hidden cases or reference transfers. The old score files, source snapshots and historical receipts remain read-only.

## Method

`grade.mjs`, `evidence.mjs` and `judge.mjs` derive from [the preserved grading protocol](../../preserve-15/grade/README.md). Evidence order, clipping, normalization and the existing exception for one archived PR description stay fixed. The judge source is byte-identical. The system rubric SHA-256 is `f4f0888a3bb77e71b997d2c70742c59434893443ecd367c9fc201ac3ff4d4edb`. The earlier common pool compared Beta 2, v33, v34 and v35. Each execution reconstructs its 395 entries and 391 distinct cards and validates all 74 judge receipts, including assigned model family, request hash, returned keys, zero tool activity, no permission denials and a clean exit.

The new comparison has two arms. Every Beta 2 grade comes from the same earlier common pool. A v39 entry can reuse both verdicts only if the entire serialized anonymous card, excluding its random key, has the same SHA-256. The card includes project, saved rule, summary when different, scope, quote, additional support quotes and the retrieved evidence excerpts. No partial, semantic or instruction-only match can reuse a grade. A blinded request contains only this evidence and the original rubric. Each judge sees an independently shuffled order and no arm labels, IDs, target dispositions or grades. The two projects have separate plans. All fresh requests must return a supported factual decision and an actionable judgment from both reviewers to count as a strict pass. A malformed returned grade stays on disk. Missing replies remain ungraded.

The current result mixes archived exact matches and fresh grading. Differences in reviewer calibration or response context can matter. Only new requests can invoke either solver, and that requires the explicit run action and authorization flag. Run from this folder only after the measurement has finished and its output is stable.

```powershell
node grade.mjs plan hono v39 reuse
node grade.mjs run hono v39 reuse claude --authorize
node grade.mjs run hono v39 reuse codex --authorize
node grade.mjs score hono v39 reuse
node compare.mjs hono v39
```

Substitute `novu` for the other project. The plan binds the three scripts, input result and screen hashes, anonymous requests and per-entry hashes. Only the two run commands invoke clients. The `score` and `compare` actions use saved data. `compare` requires complete results and reruns the offline score verification first. The two `v35-*-reuse` folders are dry checks of archived data with no solver requests.

## Comparison fields

- `saved` includes held proposals. `active` uses saved status at the time of each run. `strict` counts joint support and actionability independent of activation. `held` counts nonactive entries. A pending entry is never treated as delivered advice.
- `grounded` requires an active strict pass with a nonempty evidence excerpt, all recorded source hashes corroborated in the pinned candidate, review line, linked source or raw PR body, and an observed scope witness for every requested glob. A match to a reversal indicator excludes that item from this conservative count. This checks capture and the evidence shown. It cannot prove that all code behavior matches a rule today.
- `quotedGrounded` additionally requires a recoverable primary quotation and all visible support quotes in the shown excerpts. A missing primary can arise from command sanitization even when a local source proof exists.
- Each summary includes entry count, distinct evidence cards, distinct instruction wordings and distinct instruction-with-scope pairs. The latter uses case-sensitive one-line wording with whitespace folded and scope sorted. It makes no semantic equivalence claim. Cross-arm overlap uses that same key.
- `drops` reports raw pipeline counters for skipped, rejected, stale or unsupported stages where available. Counts may cover retries, different units or the same draft at several stages. They must not be summed into a count of missing final notes. `gaps` retains collection caveats. Stale writer rejects are listed separately from unresolved hashes, known reversal indicators and nonactive status.
- Reversal indicators use the pinned local first-parent inventories and the additional exact branch reversal verified by [the separate learning replay](../learning/REPORT.md). Incomplete local history and other forms of reversal can escape detection. A citation to a reverted pull can itself explain the reversal, so flagged items merit manual review.

## Offline preflight

The prior-pool dry run recovered all 90 Beta 2 and 190 v35 cards in these two arms with no fresh requests. Beta 2 had 41 active strict passes across both projects and 40 met the additional visible-quote condition. On the original v35 run snapshots 156 active strict passes remained, with 154 under the visible-quote condition. The v35 checks refer to their original publication statuses before the later routing-only adjustments. All reported quantities describe these specific captures and grading choices.
