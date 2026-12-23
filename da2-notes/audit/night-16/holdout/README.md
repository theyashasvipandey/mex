# Historical development checks for the overnight pass

This is a deliberately selected six-task development sample. It uses public practice repositories. No formal or sealed set entered construction. The sample is held back from solver calls until [the lock](locked.json) exists. Its ground truth consists of exact Git snapshots and bounded behavioral checks. It cannot establish how often advice helps on an arbitrary repo.

## Frozen inputs

- [Cases](cases.json) SHA-256 `708d1df6dd9cdd419cd6d8bb492a682dd64503f9d3dddc71363f69396773c0f0`
- [Lock](locked.json) SHA-256 `c55af67e3aa6783aebfaa36991741f65e8e4aa0d2361051f62a963cc86d542d1`
- [Grader](grade.py) and [verified control responses](controls.json) are hidden from the solver. The lock contains hashes of all fixture-generation inputs and outputs used for scoring.
- Python 3.14.0 and packaging 26.2 were used. A call to `python -B grade.py requests.json` takes an array of objects with `id` and `code`. It emits an equal-length JSON array in order and preserves duplicate IDs. Each result has `syntax`, `checks`, `smoke`, `ok`, `pass` and `error`. Both pass fields mean syntax and every check succeeded. A proposed solution outside the bounded language can fail with `outside-bounded-checks` even when another interpreter would accept it. Surface those cases for inspection separately. Keep the precommitted score.

## Selection and evidence

The original public Learn Deeper runs used the practice time cutoffs in May and June 2026, with saved simulated clocks. All three archive jobs ended with gaps. No clock or source lease was changed. The archive does not prove live eligibility on a later date.

The immutable SQLite reads in [inventory.py](inventory.py) require an empty or absent WAL, active learned review notes, original note and gate hashes, a stored verification and trial marker, matching checked URL and node hashes, complete nodes, saved URL state same, public origin, matching support PRs with one identifiable commit each in the archived learning pin, and a matching body. A source age recorded against a simulated clock does not prove that a live URL would pass today. The [Click](inventory-click.json), [SQLFluff](inventory-sqlfluff.json) and [OpenTelemetry](inventory-otel-python-contrib.json) ordinary inventories contain 13, 12 and 50 qualifying entries. The selected parents descend from the archived learn heads. Every retained source day, gate verification day and checked URL date precedes its task parent by at least a calendar day.

Recent-decision rows were separated and excluded. In particular InsForge #1794 was tempting because the ordinary source left the cache stamp implicit. Its earlier #1269 note was a recent decision from May, far outside its nine-day trial by July. An extended practice expiry must not be carried into this check. Jint lacked unique matching PR history for the relevant rule. Devicon lacked stored notes at the expected source home.

[prepare.py](prepare.py) confirms the first parent and merged implementation blocks directly against the pinned public histories. Every example has an ordinary target, a neighboring negative intent using the same window, and exact pre-change source. Three inputs are slices of larger changes with external setup summarized in the task prelude. The prompts were written for these examples, not copied from hidden test assertions. Existing code sometimes suggests the answer. This is intentional evidence of how much help is already available.

| ID | Public change | Parent | Earlier decisions | Behavior | Parent passed | Merged passed |
|---|---|---|---|---|---|---|
| h01 | [Click 3641](https://github.com/pallets/click/pull/3641) | b67832c2 | 3030, 3079 | Effective values in option introspection, no sentinel leaks | 5/9 | 9/9 |
| h02 | [SQLFluff 9113](https://github.com/sqlfluff/sqlfluff/pull/9113) | 804fd545 | 6635 | Public DROP MODEL type and preserved grammar | 5/6 | 6/6 |
| h03 | [SQLFluff 8755](https://github.com/sqlfluff/sqlfluff/pull/8755) | dc27832b | 6635 | T-SQL conversation completion and caller-owned batch terminators | 0/9 | 9/9 |
| h04 | [OpenTelemetry 5117](https://github.com/open-telemetry/opentelemetry-python-contrib/pull/5117) | 6321e87c | 4203 | AsyncClick dependency selection over CPython, PyPy and lint factors | 2/8 | 8/8 |
| h05 | [OpenTelemetry 4786](https://github.com/open-telemetry/opentelemetry-python-contrib/pull/4786) | ede1fd32 | 3589, 3665 | Driver version compatibility and independence | 5/7 | 7/7 |
| h06 | [OpenTelemetry 4934](https://github.com/open-telemetry/opentelemetry-python-contrib/pull/4934) | d46763f3 | 4155, 4219, 4325, 4499 | Empty and comment-only query names without breaking ordinary extraction | 5/9 | 9/9 |

The checks reject every parent and pass all merged snippets, 22/48 versus 48/48 individual checks. One alternate implementation passes for each task. One plausible near miss per task passes the first check but fails at least one hidden check. Score exact task passes as the primary measure. The per-check result is diagnostic. The two SQLFluff cases trace back to different decisions in the same PR. The six tasks do not represent six independent source histories.

## Solver isolation and limits

Only opaque task key, path, task prompt, prelude, raw context, start line and replaceable parent block are intended solver inputs, plus the visible advice for that particular arm. Replace the entire block. h03 retains its original header following an insertion. The negative intent is for separate read-delivery checks. Do not submit source IDs, answer, labels, proof dates, checks, alternate examples, private fixture files or grader code to a solver. Feedback during repair may disclose syntax and the Boolean value of the first check only.

No repository code, model-generated code or package setup script was run to establish behavior. Python ASTs are reduced over an explicitly limited set of operations and small synthetic values. The SQLFluff tests interpret a bounded grammar over symbolic token classes. They do not load the SQLFluff parser or execute SQL. The Click test uses the concurrent helper contracts and a stand-in parent dictionary. AsyncClick tests evaluate tox factor matching with either compatible requirement set permitted for lint. The Kafka check parses TOML and requirement metadata with representative versions. The DBAPI whitespace case has a particularly strong clue in the adjacent template branch. Treat complete repository syntax, type checking, package installation, and integration semantics as unmeasured.

This directory contains preparation and reference checks only. No solver, model, service or live client was called during construction.
