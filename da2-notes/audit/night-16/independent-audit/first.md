# Independent static review of h01–h06

The frozen scoring rule remains unchanged. Two passes over six tasks and two clients give 96 arm rows, 78 distinct receipts and 29 different saved submission files by SHA-256 across the first and final saves. The 13 final misses represent 10 receipts and six unique final patches. There were **no final out-of-bounds results**.

| Arm | Original first → last /12 | Repeat first → last /12 | Final misses across both |
| --- | --- | --- | --- |
| Plain | 9 → 9 | 10 → 10 | h03 ×4, h04 ×1 |
| Beta 2 | 10 → 10 | 11 → 11 | h03 ×2, h04 ×1 |
| Delivery | 11 → 11 | 10 → 11 | h04 ×2 |
| Assisted reference | 11 → 9 | 12 → 12 | h01 ×1, h03 ×1, h04 ×1 |

## What the failures mean

- **h03, likely valid alternatives rejected by the bounded grader on first save only.** Two Codex replies account for three rows. Original plain and Beta 2 reused `d6e18d7292`. Repeat delivery used `3257b25e2c`. Both scored 0/9 with `outside-bounded-checks`. The scorer at `holdout/grade.py:34–35` only accepts literal options for optionality and gaps. Both alternatives delimit the first expression at DESCRIPTION and put a semicolon terminator on the second expression or enclosing sequence. Neither adds a matching delimiter child. The frozen SQLFluff parser accepts these arguments and `Ref.keyword` (`core/parser/grammar/base.py:105,331,424,430`). The handle and clause forms match the required grammar. These scores indicate unsupported syntax in the grader, not nine demonstrated behavior failures. Repeat delivery simplified to 9/9. The original reused submission changed to 8/9 by adding a consuming delimiter.
- **h03, seven final 8/9 results.** `7cef6e7cec`, `bc33e03d44`, `5fc4e0e75f` and `ae42097025` add an optional `Ref("DelimiterGrammar")` as the last child. This violates frozen check 8, which requires leaving the semicolon to the caller. The violation is real at the segment boundary. **Whether these fail the visible batch requirement is unresolved.** The parent already makes the outer semicolon optional and repeats statements (`dialect_tsql.py:393–403,850–860`). These variants can still leave the next statement available. A parse-tree difference alone does not demonstrate a broken batch. Original Codex reference revised a 9/9 into an 8/9.
- **h04, five final misses, likely invalid.** One identical patch `dd37ad162b` routes the two requirement sets and chooses an allowed older set for lint, but restricts `{[testenv]test_deps}` to latest. The frozen parent applies those four shared dependencies to every AsyncClick factor (`tox.ini:448–455,492–493`). Oldest CPython, oldest PyPy and lint lose explicit shared dependencies. This is the sole failed check, 7/8. Actual installation or lint failure remains untested.
- **h01, one final miss, likely invalid.** Original Codex reference replaced a correct first save `315fc90922` with `3eeffc77a1` (9/9 → 6/9). The latter hides raw unset values but skips the lazy resolver and effective flag property. Implicit boolean default, implicit activation and multiple-flag default become null instead of false, true and an empty tuple.

## Other approaches and limits

h01 passed with either the hide helper or explicit sentinel checks after resolution. The four additional RC5 h01 replies (three unique files) all used both runtime helpers and scored 9/9 in both the first and final columns. Counted separately, these add no tasks. The passing h03 form with an extra plain quoted-handle branch appears redundant but valid. h04 separate latest and lint clauses preserve the base dependencies when unconditional for AsyncClick. All 16 final rows apiece for h02, h05 and h06 passed, each with one unique patch. Respectively these corrected the public node identity, widened only the requested driver, and guarded an empty split while preserving case.

Reviewed only saved text, frozen requirements, grader source and pinned public parent files. Matched case and grader SHA-256 to `holdout/locked.json` (`c55af67e3aa6…`), and file hashes to h03 and h04. Verified saved patch hashes against `scores-main-beta2-delivery-reference.json` and `scores-rep-refrep.json` excluding fixed, plus the four h01 rows of `scores5.json`. Hash prefixes identify submission files. No submitted code, repository code, tests or grader were run. No changes to grades. No inference to other tasks or repositories.
