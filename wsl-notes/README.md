# WSL release-test data

Saved from Ubuntu (WSL) on 23 December 2026, before the test harness, test homes and older checkouts were deleted to free disk space. Every archive was compared against the original files.

| Item | Contents |
|---|---|
| `rc-results/` | Reports, grades, CSVs and logs from the 0.9 release-test runs (`~/mex-rc-test.4Yg35C/live/results`). Each case has a `report.md` |
| `rc-results.tar.gz` | The same files, compressed |
| `rc-recordings-and-sessions.tar.gz` | Agent recordings, plus the session logs from the test homes |
| `rc-graded-files.tar.gz` | Small files from the graded folders |
| `rc-graded-edits.tar.gz` | One patch per graded checkout |
| `rc-evidence.tar.gz` | Evidence and control files, install logs |
| `older-results-and-logs.tar.gz` | `gbench` results and logs, `k06`, `g1` and `t1-linux` logs |
| `older-source-copies.tar.gz` | Source of `mex-pr52-ci`, `l08n-pty`, `d01`, `k02` and `flaky`, which had no git history |
| `uncommitted/` | Uncommitted edits from `b1up`, `gvl`, `k06` and `k08repro` |

`uncommitted/checkout-heads.txt` lists the commit each deleted mex checkout was on. All of them are on branches in `C:\Users\yasha\MEX\mex`.

Not kept: the harness, test homes, cloned repos, built binaries and caches. Session logs can contain anything the agents saw, so check them before sharing.
