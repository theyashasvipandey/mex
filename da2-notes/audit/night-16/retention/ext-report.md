# Targeted pre-packing check for 13 historical edits

Private development diagnostic. The primary pre-specified observations remain the full native hook runs in [rc4-live](../rc4-live/results.json) and [expanded](../expanded/results.json). This diagnostic tests the selector before packing, timing, suppression by session history, and receipt writes. It cannot establish whether an edit was solved. No client, model, network or new hook process was used.

**One preselected positive was lost on both hosts.** The archived selector qualified the h07 developer-message rule on both requests. RC4 kept it on the unrelated request only. It also suppressed the nominated rule on two genuine negative controls, h01 and h02, without losing either positive. The rest of the named target outcomes were unchanged.

## Paired results

Each row represents both Claude Code and Codex. Their candidate ID sequences agreed exactly on all 26 requests in each arm. Noninitial read offsets were preserved on all 52 host reads and neither host classified these slices as prefix reads. Entries show total eligible lines on the task and its nearby control, followed by the nominated note's eligibility. The eligibility flags are task then control. The prior column uses the outcome-16 final selector sources. No eligibility gains or reordering of surviving candidates were observed.

| Task | Prior lines | RC4 lines | Prior target | RC4 target |
|---|---|---|---|---|
| h01 | 4 / 4 | 2 / 2 | yes / yes | yes / no |
| h02 | 6 / 6 | 6 / 0 | yes / yes | yes / no |
| h03 | 6 / 6 | 5 / 4 | yes / yes | yes / yes |
| h04 | 2 / 2 | 2 / 2 | no / no | no / no |
| h05 | 1 / 1 | 1 / 1 | yes / yes | yes / yes |
| h06 | 2 / 2 | 2 / 2 | no / no | no / no |
| h07 | 4 / 4 | 3 / 2 | yes / yes | no / yes |
| h08 | 3 / 3 | 1 / 1 | yes / yes | yes / yes |
| h09 | 6 / 6 | 1 / 4 | no / no | no / no |
| h10 | 6 / 6 | 4 / 4 | yes / yes | yes / yes |
| h11 | 1 / 1 | 1 / 1 | no / no | no / no |
| h12 | 2 / 2 | 1 / 1 | no / no | no / no |
| h13 | 2 / 2 | 2 / 2 | yes / yes | yes / yes |
| **Total per host** | **45 / 45** | **31 / 26** | **8 / 8** | **7 / 6** |

Two positives qualified with the target absent on the matching negative, up from zero. Only h02 also had zero other candidates on the control. All other RC4 controls still had at least one candidate. A target on a control is a pre-specified mismatch. Other visible or missing lines do not carry independent relevance labels.

## What changed

- **h07.** Click #2902 asks for user-facing translations and untranslated developer messages. It is in scope for this parent file and passed both ordinary read checks on the positive and the control. The positive asks for a deprecation warning in terms of the author and the declaration. No subject terms overlap the instruction. RC4 marks it for a later read. The control asks about help display and ends with a request to leave checks and warnings alone. The selector strips that final clause from the requested work, but still compares terms taken from the full prompt. The only common term is the stem of *leave*, which also occurs in the instruction. That is sufficient to retain the rule. The actual merged warning is untranslated. The preselected positive is lost before packing, independently of the Codex runtime timeouts.
- **h07 and h08.** Click #3023 and #3030 cover both `src/click/**` and the exact file `tests/test_imports.py`. The test-file scope bypasses the general prose filter for the entire note. This preserves useful local-import guidance in both implementations but also on both controls. The h08 control shares *out* with the rule, but the bypass occurs before the overlap check. The h08 warning also lost the developer-message convention as a secondary candidate. The merged code uses an untranslated diagnostic.
- **h09.** The unselected documentation guidance from SQLFluff #6612 dropped on the implementation request. The actual patch includes the MySQL CONVERT manual link. This and the h08 secondary loss are plausible opportunities identified retrospectively, with no independent adjudication.
- **h03 and h10.** The controls share terms such as *segment* or *grammar* with the target even when the request is for an explanation of neighboring behavior. **h05 and h13** have structured practice metadata and skip the branch specialized for prose trials. In particular, a version-pinning reminder also qualifies on several unrelated OpenTelemetry Python code reads.
- **No change for five missed positives.** h04 and h09 have explicit literal anti-pattern triggers on other examples. Neither is an unconditional read reminder. h06, h11 and h12 have broad scope but insufficient ordinary file evidence under both selectors. Matching some terms in a request cannot independently satisfy that gate.

The primary RC4 results contain only candidates admitted by this diagnostic. The h02 and h03 positive replies each omitted one other candidate on each host. The h07 Codex positive and negative replies were empty, and its [error log](../expanded/h07/errors.json) recorded two prompt deadlines and two record-commit deadlines. Both saved focus vectors matched our reconstruction. The Claude Code control included the translation rule and its positive omitted it. The [h08 log](../expanded/h08/errors.json) showed a Claude Code prompt deadline without a membership discrepancy. Other than h02, h03 and h07 above, delivered membership matched the RC4 candidate set. This comparison does not attribute packing decisions to any particular budget limit.

## Protocol and checks

[ext-run.py](ext-run.py) used [the original six locked tasks](../holdout/locked.json) and [the seven-task extension](../extension/locked.json). It checked both case hashes, original scripts, parent setup references, eligible inventories, on-disk file hashes and every line range. Original native traces store replies, events and session IDs but omit request payloads. The two required events were reconstructed using the archived driver definitions, exact prompts, absolute paths, shell slices, transcript filenames and recorded session identifiers. The 52 reconstructed RC4 focus vectors all matched the saved binary records after per-note digest verification. The historical arm's Matched field also compares against saved RC4 vectors, so it is not a historical verification rate.

The [test](ext_test.go) loads actual active entries and setup notes, checks note hashes, reads immutable indexes, and invokes the adapter parsers, focus and moments functions. The prior arm pins moments, task_read, read_evidence and shell.go to hashes from [the prior record](../../outcome-16/sources.json). A first compile-only attempt revealed a companion dependency on a newer shell parser helper. The successful [prior overlay](ext2-before.overlay.json) restored that helper's tracked pre-change companion, Git blob `edb904c44d472d099acfd35b7753d291efe6473c`, and omitted the later prefix helper. All other supporting code comes from the shared working checkout. The [RC4 overlay](ext2-rc4.overlay.json) pins the three delivery files and verifies the shell parser hashes. This is a selector comparison, not a historical executable replay. No archived fixture, product file, database or source status was edited.

- [94 verified inputs](ext2-manifest.json) SHA-256 `3730753b79daa1a2c52c1bafd2a5a21423f87b7ab8c1d8cfe26679a84a83bce6`
- [Prior candidates](ext-before.json) SHA-256 `5b77fda564680320e5b4963e9a22cb4a2be10923e63be5bf63064bf282ae7250`
- [RC4 candidates](ext-rc4.json) SHA-256 `561a2078993f9b51ff25695e283e1983d083fda6bd9661716115888f110a7a99`
- [Request labels and delivered IDs](ext-labels.json) SHA-256 `aacb3ffb9e4cc0608f71832646d8c6aac2ede146fcda361739d80c2ac75d10e0`

To compare a private alternative, use [ext-alt.py](ext-alt.py) from this directory with a fresh lowercase tag and the absolute path to the private selector under night-16. The helper snapshots that source, verifies the pinned inputs and runs exactly two isolated Go tests for these 52 and the [336 earlier reads](RC4.md). The summary retains both hosts, every candidate change with historical labels when available, prefix changes and survivor reorderings. No actual hook process is started.
