# Bounded explanation-only read experiment

Proposed only. No checkout file, prior evidence or solver input changed. The proposed diff is `inspect8.patch`, SHA-256 `397aaab54ca50e00d5ad4350bb88ee63a38e6c201c94d5cba07dde243f282bbb`. It touches only `native/delivery/inspection.go` and its test. I recommend a candidate replay before adoption. No live session, network access or new model call was used.

## Scope

The existing branch defers a review when a user expressly sets its subject aside. The added alternative requires a specific explanation imperative about existing behavior plus a separate preservation boundary. A check or review requires an explicit report-only tail, whose subject also participates in the direct match. Bare questions with unrelated exclusions still use the earlier behavior. Ordinary edit requests, recognized historical and safety questions, and safety language in the recommendation are protected against this extra deferral. The guard uses the same eligibility constraints as before, including personal active trial review rules only, simple directory or repository scopes, no explicit triggers, no aliases, no process or version pin, and absent practice or bare unchecked practice. A shared direct subject, connected phrase, short plural, or explicitly named symbol keeps the usual selection. This adds no new saved data or user setting.

## Evidence

All 388 archived reads had equal full and v7 light focus bytes and ordered candidate lists. Comparison with `../read/production-*.json` preserves order and never introduces new candidates. The 336 older reads retained identical focus bytes and lists, including 58 jointly useful and 34 useful line occurrences under earlier labels. All 26 positive reads in the later set also retained identical focus bytes and lists.

| Later windows, per host | Existing | Proposed |
| --- | ---: | ---: |
| Positive candidates | 33 | 33 |
| Positive target hits | 8/13 | 8/13 |
| Previously shown positive lines retained | 31/31 | 31/31 |
| Negative candidates | 17 | 12 |
| Negative target hits | 1/13 | 1/13 |
| Negative reads with no candidates | 5/13 | 9/13 |
| Negative reads with jointly unrelated advice | 8/13 | 4/13 |
| Negative unrelated / adjacent / split / direct lines | 12 / 4 / 1 / 0 | 7 / 4 / 1 / 0 |

Each removed candidate corresponds to one previously shown full line unanimously judged unrelated by the existing blind pair. The removed lines were two for h10 and one each for h11, h12 and h13, identically for Claude Code and Codex. In h05 the focus changed for other entries, with no change to candidate membership on this read. h03 remains a false target. The proposal preserves its explicit secondary focus request. The two hosts represent the same underlying tasks.

The grade transfer joins the previous RC7 exposure, native note ID, exact displayed content and blinded card ID. On each negative read every candidate had appeared in RC7. The two extra eligible positive lines per host were already absent from displayed RC7 text. They have no transferred grade. The positive grade breakdown per host remains ten direct, seven unrelated, seven adjacent and seven split. Full results are in `comparison.json`, SHA-256 `025581e4fc017ca576f3577de07a8705cd7c93dd99fca7c4296f3c520683627d`.

## Checks and limits

- The new test against unchanged source failed exactly the three new deferral cases. The proposed overlay passed all 28 focused top-level tests, including the two-host later-read case. The delivery package passed go vet. See `red.log`, `check.log`, `run.log`, `vet.log`, per-command done files and `join.json`.
- The harness reuses the pinned read-only evidence and Go test files from `../read/`, including actual exported note hashes, registered paths, anchors, prefix flags and adapter payloads. Go used one package worker, two logical CPUs, CGO and proxy disabled, isolated temporary homes and a read-only cache helper. The patch passed git apply --check against the pinned checkout. To repeat in a fresh folder, adapt the scratch path assertion in a copy of `check.py`, run `python -B build.py`, then `python -B check.py` once for each of `prepare`, `red`, `check`, `run`, `vet`, then `python -B summarize.py`. Saved logs are protected against replacement.
- These are selector results. A fresh binary is needed for packing, startup, actual display, persistence and timing results. The motivating questions and prior errors were known during design. The held-back historical inputs check retention only. There is no new prospective evidence.
- The English guards are bounded heuristics. A paraphrase, a compound identifier fragment, implicit background, or a safeguard stated only in the full body can escape these checks. The light representation contains the one-line recommendation. Existing paths for named exclusions and unrelated reviews are unchanged. A postponed topic can still surface on later relevant prompts and the edit path itself is unchanged. There is no guarantee of zero recall loss beyond the replay set.

