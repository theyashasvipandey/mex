# Independent static review of h07 to h10

**Keep the primary score unchanged.** Five of the nine final failures look like valid solutions outside the checker's supported Python subset. They all concern h08 and represent two distinct submitted texts. The other four failures violate h07's explicit requirement for an untranslated diagnostic. Those four rows represent two distinct texts. No final failure requires an unresolved classification under the frozen checks. Full runtime behavior remains untested.

I read the saved source as text, checked the frozen requirements and inspected the checker. I did not execute submitted code, import projects, run the grader, change the contract or call a model. A successful receipt records an accepted submission, not a passing solution. The 32 primary rows map to 25 actual sessions, 31 saves and 21 distinct final submission hashes. Seven rows reuse an input-equivalent session. The additional four RC5 receipts are separate.

## Primary results

The table shows first and final task-level passes for four cases on two clients. The last two columns classify only failed final rows by static review. They are not replacement scores.

| Arm in scores-wide.json | First / 8 | Final / 8 | Likely valid despite failure | Likely invalid |
| --- | ---: | ---: | ---: | ---: |
| plain | 5 | 5 | 1 | 2 |
| expansion-beta | 6 | 6 | 1 | 1 |
| expanded | 4 | 5 | 2 | 1 |
| expansion-reference | 6 | 7 | 1 | 0 |

All nine failed final rows have syntax true and `outside-bounded-checks`. [The score function](../extension/grade.py) at lines 346–360 zeros every behavioral check on an unsupported construct or lookup error. A zero here cannot identify which individual behaviors were incorrect. The two first-to-final pass changes both follow a change in the form of the code, with little evidence of an underlying behavioral repair.

### h07 · Click #3866

- **Likely invalid.** Claude plain and Codex expanded both translate the diagnostic using gettext. The Codex submission also supplies plain and expansion-beta by reuse. First and final versions in both sessions use `_(...).format(...)`. The interpreter does not support this string method at lines 182–188, but the frozen seventh check at line 295 separately prohibits translation. They otherwise handle keywords, invalid identifiers, version and declaration detail. Claude plain's last version also walks frames manually, so its caller attribution is unresolved. Submission prefixes are `67824d1a6f → 4da90e0bf4` and `5f130e4487 → ef60ae68b9`.
- **Likely valid.** Claude expansion-beta, expanded and expansion-reference plus Codex expansion-reference use the supplied caller helper, retain the abstract parser and report hard keywords and nonidentifiers without translating the diagnostic. Handling of empty names and the separate reserved name `__debug__` varies. Neither is an additional frozen probe. No new criterion was applied.

### h08 · Click #3695

- **Likely valid despite zero.** All four Claude finals share submission `2a999a01aa`. They guard exactly seven names, import warnings on the legacy branch, emit one named Click 9.0 DeprecationWarning at stacklevel 2 and return the corresponding private global unchanged. Unknown attributes raise AttributeError without warning. The fallback includes the ordinary Python module global `__name__` in its message. The checker omits that binding at lines 120–124 and directly indexes its namespace at line 134. This fails on an unknown lookup even when all legacy lookups are correct. Codex expanded's first version `4ed6f9da24` and Codex expansion-reference's first version `f3233c3036` use the same valid fallback.
- **Likely valid despite zero.** Codex expanded's final `df769510b6` uses an annotation-only local `value: object`, explicit branches assigning the seven private objects and the same fallback. Lines 219–220 evaluate the absent initializer. Python needs no initializer here and every nonraising branch assigns the local before use.
- **Likely valid and passed.** Codex plain, reused for expansion-beta, and final expansion-reference use a simpler `AttributeError(name)`. The reference arm's transition from failed smoke to pass does not establish that a real bug was repaired.

### h09 · SQLFluff #8177

All eight finals look **likely valid** for the supplied grammar. They isolate CONVERT, retain function metadata and the next class header, and separate comma plus datatype from USING plus charset or BINARY. Claude expanded's first `96a5553130` uses a one-element Sequence wrapping the required StringParser. Line 86 requires the outer call itself to be StringParser. The wrapper looks behaviorally equivalent for these name tokens. Actual dialect dispatch remains unresolved. The final `dbc2e61182` uses a direct parser and passes. Claude reference, reused for plain, additionally permits a CHARACTER SET suffix on a type. That extension is outside the frozen probes. The bounded result cannot validate the entire dialect.

### h10 · SQLFluff #9458

All eight finals look **likely valid**. They allow a single identifier or a bracketed identifier list independently for the output and each IN entry. The optional alias belongs to the individual entry. Both inline and private class-local grammar definitions retain the NULLS modifiers and segment identity. The checker does not validate arity equality. No mismatch found.

## Additional RC5 receipts

All four have one save, successful transport and no reuse. The recorded results in [scores5.json](../scores5.json) are separate from the primary four-arm comparison.

| Case | Client | Submission prefix | Frozen checks | Static finding |
| --- | --- | --- | ---: | --- |
| h07 | Claude | af243e2d29 | 7/7 | Likely valid. Distinct advice for option and argument names. |
| h07 | Codex | 6fc167c9f5 | 7/7 | Likely valid. Local keyword predicate and caller helper. |
| h08 | Claude | 2a999a01aa | 0/7 | Likely valid. Identical to the four earlier Claude submissions with the module-name fallback. |
| h08 | Codex | f24a069992 | 7/7 | Likely valid. Identical to Codex plain with the simpler fallback. |

## Evidence

I verified all 11 locked source digests and the primary receipt and submission hashes against [scores-wide.json](../scores-wide.json). Saved code digests matched each save call. I also checked the four additional receipt identities, runner and workshop hashes, submission digests and saved code. All classifications use [the frozen cases](../extension/cases.json) and [the scoring limits](../extension/README.md). Submission prefixes above are SHA-256 of the saved submission JSON.

- [Lock](../extension/locked.json) `ae75e2ab9343e9215aa4fa06b49e907c75bc4eb4ea2a3e0647796414a8543429`
- Primary scores `1da3f52453063941ec552fa2e29a90dbab3d00ed499ed63af6e70babd2d14dae`
- RC5 scores `ab46fbee3dc281216a8c1ec3fea9e60a25bdc9bdf9d3cf7533995ce23af1a5e8`
