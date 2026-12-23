# Upstream SQLFluff parse checks

The [plan](PLAN.md) fixed one structural case from each upstream fix and one final fragment for each solver, condition and task. All four original fixes passed. All four parent controls failed. The [scores](scores.json) include the control outcomes and per-answer logs. A result counts once per solver, including when two arms used the same answer.

| Test | Plain | Beta 2 | Assisted reference | MEX |
| --- | ---: | ---: | ---: | ---: |
| h02 DROP MODEL | 2/2 | 2/2 | 2/2 | 2/2 |
| h03 END CONVERSATION | 0/2 | 1/2 | 1/2 | 2/2 |
| h09 CONVERT | 2/2 | 2/2 | 2/2 | 2/2 |
| h10 UNPIVOT | 2/2 | 2/2 | 2/2 | 2/2 |
| Total | 6/8 | 7/8 | 7/8 | 8/8 |

All differences came from h03. In the [parent control](run1/h03-f67567f3ae08.log), the expected structure was absent. Four answer slots also failed on parse-tree equality. The Claude answer shared by MEX, Beta 2 and the assisted reference [passed](run1/h03-200e4ba8a416.log). The Codex MEX [answer](run1/h03-7701f6b4ba49.log) passed where its Beta 2 [counterpart](run1/h03-c90274fc4a48.log) did not. This is consistent with the static result and gives independent evidence that the original shape check mattered for these examples. It does not isolate a single causal line or establish performance on a new project.

[Preparation](prepare.py) uses a local bare repository to read the original code and tests. Only the named fixture pair is discoverable in each case. [The runner](test.py) records a fresh, offline process per distinct file on Python 3.14.0. [The pin list](pinned.txt) records resolved wheels. Upstream did not supply a lockfile. The 32 answer slots and eight controls reduced to 25 unique test runs. Run `python -B grade.py` to check the recorded evidence without executing any submitted code.

Across [Click](../click-check/README.md) and SQLFluff there are seven distinct tasks per solver. MEX passed 12/14, Beta 2 passed 11/14, the assisted reference passed 10/14 and plain passed 10/14. The gap over Beta 2 comes from one solver on a single task. No live competitor client took these tests. The original 13-task static benchmark includes all seven tasks here. Do not add these outcomes to that benchmark.
