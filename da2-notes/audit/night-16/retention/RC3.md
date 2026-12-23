# RC3 retention check

16 December 2026. [Comparison](rc3-comparison.json) SHA-256 ae5c3a7ae2004c9f3921f710a36bafa3e51951271644691dfe01944fc2c3db71. [Hashes](rc3-hashes.json). The only changed selector source since [RC2](rc2-hashes.json) is [task_read.go](rc3-task_read.go), pinned at 8b13ca6e47b3e544761f00f3ee24eac0c2f16bfe37b919c6b02989ab883cd4c0. The other two pinned selector sources are [read_evidence.go](rc3-read_evidence.go) and [moments.go](rc3-moments.go).

**Every previously useful line remained a read candidate.** Both hosts agreed on all 163 requests. Count each request once. The verification also ran 10 additional mechanics read sessions across hosts with their one previously visible line preserved. All 336 historical decision vectors matched the archived, integrity-checked records. The aggregate comparison has 50 changed note focus bytes, no prefix flag differences and no reorder of an unchanged candidate set.

| Requests | Count | Historical visible | Retained | New candidates |
|---|---:|---:|---:|---:|
| Earlier history and 16 pairs | 52 | 30 | 30 | 0 |
| 12 later pairs | 24 | 11 | 11 | 0 |
| 10 fresh pairs | 20 | 17 | 17 | 0 |
| 8 transfer pairs | 16 | 10 | 8 | 1 |
| Restoration and targeted windows | 37 | 20 | 20 | 0 |
| Seven repair pairs | 14 | 6 | 6 | 0 |
| **Per host** | **163** | **94** | **92** | **1** |

All 29 earlier lines judged useful by both archived judges and all 17 later hits under the original target labels remained eligible. Nine nominated probes, eleven other ungraded lines and three disputed lines also remained eligible.

The RC2 loss of Novu #12103 on ba5953668bdb0ad4 is gone. The original provider-key instruction is again the sole read candidate. Both new negative matches from RC2, #9573 on 79e485ee824d192a and #13307 on aa17f915bb3887f8, are absent again.

The only remaining changes from the historical candidate sets are on two Novu transfer requests. On af6f29474a60ee6b the CLI pagination question no longer triggers the #12894 terminology rule or the incidental #13076 reminder. On b226ec4488ed7fa7 the question about the first unit-test executable now qualifies for #12933 after the manifest read. Neither case was newly adjudicated. The [overlay](retention_test.go) checks the stage before final packing and receipt writes, so the added candidate does not establish actual delivery. The requests are development regression fixtures.

## Reproduction

The traces, suite, labels, overlay definitions, test and historical results all retain the same SHA-256 hashes as RC2. A byte-level reassembly check for labels first detected different ordering of keys in a window with multiple lines. [stage-check.py](stage-check.py) compares the same parsed JSON values, retaining list order. It checked all inputs and left the original serialized files intact. The historical selector and matching details are in [README.md](README.md).

```powershell
Set-Location C:/mex-test-tmp/da2/audit/night-16/retention
python -B stage-check.py
python -B run.py final-retest
python -B pin.py final-retest
```

Use a fresh tag for subsequent runs. RC3 took 10.43 seconds inside the overlay test. There were no fresh hook processes, solver calls, database writes or prior fixture changes.