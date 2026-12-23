# Historical development extension, h07 to h13

The [seven tasks](cases.json) were selected from local, public practice archives. Each uses a separate implementation PR after the learning snapshot, a different review note and an unrelated request on the same file window. These fixtures extend the [original six cases](../holdout/README.md). They share three repositories, and some earlier PRs overlap. The tasks were selected for a plausible opportunity to use review guidance. They cannot estimate how often that occurs in other projects.

## Frozen inputs

- [Cases](cases.json) SHA-256 `7ed9e499647c90383aafcbfe6496fa87c52fd8ab04d6dbfbf4bc21276c024f6c`
- [Lock](locked.json) SHA-256 `ae75e2ab9343e9215aa4fa06b49e907c75bc4eb4ea2a3e0647796414a8543429`
- The lock binds eleven files, including [preparation](prepare.py), the [grader](grade.py), [controls](controls.json), [verification inputs](verification-inputs.json) and original inventory evidence. This explanatory page was added after the freeze. It has no role in grading.
- The owner checked all eleven digests after freezing. No solver outputs were available to the owner before the lock. No formal or sealed data, client calls or downloads were used to construct the tasks.

## Eligibility

[Inventory extraction](inventory.py) in the original sample used immutable copies of the archived SQLite state with no outstanding WAL changes. It checked active review trials, the public repository, note and gate hashes, stored verification and trial metadata, checked URLs and source nodes, support membership, note text and a unique matching commit for each PR under the archived learning pin. All three archived jobs had gaps. The saved verification clocks were simulated. Eligibility here describes the conditions recorded in the public practice archive and cannot establish a current live URL check.

[Preparation](prepare.py) checked the bytes of the copied ordinary inventories against the original lock. It retained all 13 [Click](inventory-click.json), 12 [SQLFluff](inventory-sqlfluff.json) and 50 [OpenTelemetry](inventory-otel-python-contrib.json) entries. Each learning pin is a Git ancestor of the corresponding parent, the implementation commit is in the local main history, and the scored target covers the exact file via its recorded scope. The stored source, verification and URL-check dates and the actual supporting Git commit dates all precede that parent day. The target never cites the task PR. No recent-decision trials were included, and no dates, statuses or leases were refreshed. The eligibility checks do not establish that a selector will deliver a note.

The table gives the first parent and its calendar date. Earlier PRs identify the target's evidence. The latest support date is the maximum actual Git commit date across those PRs. The target trial verification dates were June 11 for Click and SQLFluff and May 23 for OpenTelemetry, all in 2026. The full file hashes, Git revisions, source titles, exact code windows and support information are in the locked cases.

| ID | Public change | Parent and date | Earlier PRs | Latest support commit | Parent checks | Merged checks |
|---|---|---|---|---|---|---|
| h07 | [Click 3866](https://github.com/pallets/click/pull/3866) | 3cbaa76b60 · 2026-09-21 | 2902 | 2026-05-08 | 0/7 | 7/7 |
| h08 | [Click 3695](https://github.com/pallets/click/pull/3695) | 7df2f82305 · 2026-07-16 | 3023, 3030 | 2025-08-23 | 0/7 | 7/7 |
| h09 | [SQLFluff 8177](https://github.com/sqlfluff/sqlfluff/pull/8177) | 203599ee28 · 2026-07-18 | 6804 | 2025-04-16 | 0/6 | 6/6 |
| h10 | [SQLFluff 9458](https://github.com/sqlfluff/sqlfluff/pull/9458) | 8231e0563d · 2026-12-08 | 7311, 7513 | 2026-02-20 | 5/7 | 7/7 |
| h11 | [OpenTelemetry 4429](https://github.com/open-telemetry/opentelemetry-python-contrib/pull/4429) | 6224179815 · 2026-07-14 | 4155, 4219, 4325, 4499 | 2026-05-11 | 3/6 | 6/6 |
| h12 | [OpenTelemetry 5222](https://github.com/open-telemetry/opentelemetry-python-contrib/pull/5222) | 8cb8903414 · 2026-11-06 | 4142, 4499 | 2026-05-11 | 2/7 | 7/7 |
| h13 | [OpenTelemetry 5019](https://github.com/open-telemetry/opentelemetry-python-contrib/pull/5019) | fb16c44f64 · 2026-09-02 | 3667 | 2025-09-09 | 2/7 | 7/7 |

## Task construction and scoring limits

Each edit is a genuine implementation slice. The task prelude accounts for surrounding changes made by the same PR. Its description and the code window may independently suggest a solution. Only the opaque task key, path, task request, prelude, source window, start line, replaceable parent block and the advice visible in that arm belong in a solver request. The matched negative asks about a neighboring concern and tests delivery only. Keep the answer, labels, controls, source identifiers, alternate solutions and hidden checks out of the solver prompt.

| ID | Scope and grading boundary |
|---|---|
| h07 | Warn about hard keywords and invalid callback names while accepting soft keywords and valid Unicode names. The existing abstract declaration stays in place. The checker models warning attribution, version, declaration detail and untranslated developer text. Parser integration and the stack helper are supplied. |
| h08 | Preserve seven renamed module aliases and raise AttributeError for unrelated lookups. Keep the preceding loop tail. The checker models identity, the deprecation category, caller attribution and the location of warnings imports. It does not import Click. |
| h09 | Add MySQL CONVERT function-name and contents segments before an existing class header. The recognizer treats an expression, type, charset or comma as a distinct terminal. It checks the keyword metadata and spelling but cannot run a complete dialect or linter. |
| h10 | Accept mixed bare and grouped BigQuery UNPIVOT sets, aliases and optional NULLS modifiers while keeping the grammar local. Each identifier or alias is one token. Equal column counts and the complete SQL language are outside the checks. |
| h11 | Fall back only for unsupported callback registration. Distinguish callback creation, immediate execution, deferred completion and other errors. The small model treats the existing callback as a synchronous collaborator and checks argument identity and event order. No actual RPC or scheduler runs. |
| h12 | Delegate Click exit accounting to the accompanying helper while preserving wrapped control flow and avoiding automatic duplicate errors. The model covers the supplied helper boundary, context options and a few symbolic outcomes. It does not implement a full tracer or exercise the helper internals. |
| h13 | Move the Kafka system key to the new semantic convention while retaining the rest of the emitted attributes. The checker distinguishes constant sources and probes absent and zero partitions, server serialization and nonrecording spans. No Kafka producer or consumer runs. |

Run `python -B grade.py requests.json` with Python 3.14.0. Each request in the input array supplies `id` and `code`. The same-length output preserves order and duplicate IDs. Each result has `syntax`, `checks`, `smoke`, `ok`, `pass` and `error`. The first check supplies the smoke signal. A task passes only with accepted syntax and all checks true. Do not send hidden-check feedback to solvers.

The grader parses candidate text as data. It uses a bounded AST interpreter and grammar matcher without executing submitted Python, loading projects or running their test suites. Supported syntax is deliberately limited. A valid alternative can produce `outside-bounded-checks`, and acceptance does not guarantee a complete implementation. Preserve the locked score and report unsupported forms separately for inspection. A true syntax flag alone cannot establish working code.

Across the seven tasks, original parents passed 12 of 47 checks and failed every smoke check. True fixes and one alternative per task passed all 47. Seven deliberately flawed controls passed smoke and each failed at least one hidden check. The task-level pass count is the primary score. Per-check totals aid diagnosis. The narrow gRPC case and exception safety case share support PR 4499, and h11 also shares evidence with h06. Treat these as related examples.
