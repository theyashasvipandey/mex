# Windows hook startup and first-read reliability

**Keep the startup gate open.** The packaged hook completed synthetic reads faster than Beta 2 on this Windows machine. Both exceeded the allowed overhead. No product edits came from this investigation. No gate, timer, instrumentation, dependency, system setting or installed tool changed.

## Release check

The coordinator ran the ordinary strict Windows timing tests on the integrated changes with the mode unset. In 200 calls per condition the hook measured 39.23 ms p95 against 27.26 ms bare with no counter location, and 37.66 ms against 23.66 ms bare with counters. Both missed the 17 ms absolute target and the alternative allowance of 8 ms above bare. The reported overages above bare were 11.97 and 14.01 ms using unrounded values. The checks observed three SQLite counter writes in the second condition. Source [round1/gates.log](C:/Users/yasha/.codex/visualizations/2026/12/16/01a27e67-498f-7ff0-8199-902953fe18a2/round1/gates.log).

## Matched process comparison

The independent [process experiment](handles/results.json) used 200 rounds after ten warmups in rotating and reversing order. Each child had an isolated synthetic home, a registered checkout, an on-state control file, a TypeScript file and a Claude Code PreToolUse Read. The two conditions differed in publication of the counter location and database. Each database used its own version's migrations. All 210 calls in every counter-enabled condition were accounted for with 148 committed and 62 pending. The observer saw two positive database-count changes for each arm. Every measured command returned the required bytes, zero status and empty stderr. These are diagnostic measurements under normal concurrent machine load.

| Build | Version p50 | Read p50 | Read p95 | Read p50 with counters | Read p95 with counters |
| --- | ---: | ---: | ---: | ---: | ---: |
| Bare empty Go reply | — | 21.54 | 23.72 | — | — |
| Beta 2 | 29.24 | 33.68 | 36.87 | 35.95 | 41.40 |
| Original Windows npm hook | 27.78 | 31.84 | 35.20 | 34.23 | 40.31 |
| Frozen RC8 rebuilt | 27.79 | 31.88 | 35.21 | 34.00 | 38.57 |
| Private single-open reader on rebuilt RC8 | 27.66 | 31.91 | 37.45 | 33.58 | 38.58 |

All times are milliseconds. [Paired results](summary.json) show that the original npm package was faster than Beta 2 by median 1.70 ms without the location and 1.70 ms with it. Descriptive 95% block-bootstrap intervals for those gains are 1.37–1.90 and 1.62–1.95 ms. They use seven complete 26-round blocks, excluding the last 18 rounds only from resampling. These intervals describe this run on one machine. The npm executable is the pre-rebuild copy of npm/hook-win32-x64/bin/mex-hook.exe, SHA-256 002ec2d2c9661fafca93a78cc05a08cb6ed43a6f02904e687a64c587381c90f9. Its presence in the checkout does not prove the exact source revision. The second RC8 build used the [frozen inputs](source.json) verified against the prior [replay manifest](../ready-16/rc8-replay/source.json), the release archive and Git revision d13c12fe. The baseline used Beta 2 commit 0c998ca5092d7e8e403284373f8e5f429d62c6d4. All three used production build settings. The archive builds lack the npm executable's Git metadata.

## What the process pays before a read

[Version probes](imports/results.json) used 140 rotating rounds after ten warmups. Each synthetic main printed the exact same version bytes with one blank import, starting with an os/io control. Go discarded unreachable code. The ordinary package and the frozen RC8 executable ran their own version command. The intervals below use ten complete blocks of 14 rounds. The process-cycle counts are from Windows QueryProcessCycleTime on each child and include user and kernel work. They are not CPU durations.

| Import or build | Image bytes | Wall median ms | Median process cycles, millions |
| --- | ---: | ---: | ---: |
| os/io | 1,482,752 | 22.60 | 45.42 |
| net | 1,609,728 | 25.53 | 54.94 |
| golang.org/x/sys/windows | 1,669,120 | 25.83 | 55.40 |
| modernc.org/sqlite | 5,938,688 | 27.47 | 60.16 |
| internal/hook | 7,853,568 | 28.11 | 62.11 |
| Frozen RC8 | 13,555,712 | 28.87 | 65.28 |
| Original npm hook | 13,556,224 | 29.04 | 65.11 |

The npm package added a paired median 6.45 ms [5.92, 6.89] and 19.79 million cycles compared with os/io. Across process boundaries this was about 0.11 ms until the parent's spawn returned, 5.38 ms from that point to observing the first byte, and 1.00 ms thereafter through exit. These wall intervals include scheduling, pipe handling and parent work. Independently calculated medians need not sum.

The SQLite import, which already brings in Windows and networking dependencies, added 5.12 ms [4.68, 5.55] above os/io. The net import alone added 3.16 ms [2.89, 3.51] above os/io. The hook import added 0.45 ms above SQLite, and the real binary added 0.81 ms above hook-only. These are overlapping measurements and include package initialization, reachable image differences and process teardown. Comparing only image sizes cannot identify causal load cost. The [six independent init traces](imports/traces.json) per variant showed a 2.75 ms median net initializer in the npm package. The [previous dependency diagnostic](../ready-16/latency/README.md) found that removing the network dependency in an unsupported private copy saved about 2 ms and still missed the target.

The Python parent measured elapsed wall time with QueryPerformanceCounter at 100 ns reported resolution. Go trace timestamps in the synthetic profiles often advanced by roughly half a millisecond, so a zero-duration hook phase can still contain work. The substantial elapsed time and additional process cycles are independently observable. Nothing here isolates an antivirus scan, a particular filesystem driver or clock drift. The bare measurement is a local process baseline under the observed load.

## Changes considered

The [private overlay](valid.json) opens the Windows control leaf with FILE_FLAG_OPEN_REPARSE_POINT and validates the same handle before bounded reading. It avoids the extra open performed by os.SameFile. The [before](test-before.log) and [after](test-after.log) variants each passed ten focused tests including link and dangling-link refusal, size bounds, malformed controls, capture, pause and telemetry. Five isolated 400 ms benchmark samples per arm reduced the median read from 489 to 244 microseconds and allocations from ten to seven. A missing control moved from 70 to 75 microseconds. Whole-process median changes were +0.14 ms [−0.12, +0.51] and −0.33 ms [−0.56, +0.14] without and with counters. Both intervals span zero. The variant remains private.

The earlier [comparison](compare/results.json) accidentally targeted the active path with the overlay while compiling the frozen path. Hashes revealed two identical binaries, useful only for estimating noise. Their p95 values differed by 1.72 and 0.87 ms. The corrected [script](once.py) explicitly verifies distinct hashes. The [first exploratory run](baseline/results.json) used the prior latency diagnostic executable in the arm named rc8. That earlier build is superseded by the verified comparison above.

A larger reduction would require changing which dependencies load in the short-lived process. A separate engine would have to preserve host detection, pause and consent, one reply, bounded deadlines, counter integrity, output levers and ledger holdouts. The present evidence does not justify shipping a separate launcher, modifying third-party code or skipping these operations.

## First-read deadlines

The prior [quiet lock replay](../ready-16/quiet8/summary.json) has a separate failure mode. Both hosts delivered all six initial attempts at each of 0 and 85 ms lock delays. With a 380 ms lock, Claude Code entered delivery after a median 10.88 ms and spent 202.07 ms in the writer lock phase. All six first reads failed with SQLITE_BUSY. Codex reached delivery after 246.82 ms and all six succeeded. The prior replay found one receipt per pair after the next read. A subsequent delivery cannot guarantee guidance during the missed read. Altering startup by a fraction of a millisecond will not resolve this contention. Keep the existing cancellation and single-commit protections. This lock replay cannot establish the cause of the other historical deadline failures.

## Evidence and custody

[analyze.py](analyze.py) reads the local diagnostic outputs and the already collected quiet lock summary, then verifies the pinned executables, output accounting and test totals. [summary.json](summary.json) includes source and result hashes. Build and measurement scripts use Python with bytecode disabled, Go 1.27.0 windows/amd64 with CGO disabled and two logical workers, a read-only dependency cache and no network access. All new sessions were fabricated. No model or public service ran. The scripts are write-once and location-guarded. To repeat, use a fresh private scratch path and update its path guard. Build the two Git snapshots with build.py, prepare the frozen build with pin.py and the valid variant with once.py, then invoke timeit.py with a new output name and the beta, real, pkg and once tags. The original npm snapshot is saved as real.exe. The private test script uses bench.go and valid.json. Run probes.py build and then probes.py run to collect the import comparison. Two disposable Git extractions, the exploratory head binary and the duplicate flag binary were removed to make room for concurrent release checks.

