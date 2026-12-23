# What changed when we ran the Click tests

The [plan](PLAN.md) covers three saved fragment tasks per solver, with 24 answers across the four conditions. See [the complete results](scores.json). All three original fixes passed. All three old-code controls failed. We supplied the surrounding upstream changes. These are focused checks of submitted code in that context. None of the solvers was asked to complete the entire pull request.

| Upstream test files | Tests per substitution | Plain | Beta 2 | Assisted reference | MEX |
| --- | ---: | ---: | ---: | ---: | ---: |
| h01 option defaults | 28 | 2/2 | 2/2 | 1/2 | 2/2 |
| h07 callback parameter warnings | 950 | 0/2 | 0/2 | 0/2 | 0/2 |
| h08 deprecated helper names | 9 | 2/2 | 2/2 | 2/2 | 2/2 |
| All three | | 4/6 | 4/6 | 3/6 | 4/6 |

The callback warning story illustrates how a useful reminder and an incorrect patch can coexist. The MEX [Codex submission](run2/h07-69c56bfcb14f.log) passed 944/950 and the [Claude submission](run2/h07-85f068f61883.log) passed 948/950. Their developer warnings mentioned Click 9.0. Both missed project wording checks. The original grader accepted both. On h08 it rejected the Claude alias implementation, which passed the real tests in every condition. The upstream results do not imply that every correct alternative passes or that the warning wording was specified in the prompt.

[Preparation](prepare.py) checks the final submission hashes against the saved primary score files. [Dependencies](requirements.txt) are the six wheels checked against all three revision lockfiles. No dependency was installed globally. We used Python 3.14.0, a temporary checkout per fragment, the original project pytest settings, and local distribution metadata from each fixture. The [first run](test.py) finished every h01 variant and the h07 positive. Its h07 negative control exceeded 110 seconds. The [continuation](resume.py) skipped all ten completed variants. It stopped at the first failure only for the two outstanding negative controls. All candidate and positive runs executed their complete selected tests. The two phases produced 23 distinct results, including six controls. Run `python -B grade.py` to recompute the scorecard from the frozen outputs without running submitted code.
