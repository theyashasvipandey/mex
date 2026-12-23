# Windows hook startup, bounded follow-up

**Recommendation** Keep the shipped dependency graph and leave the timing failure open. The deployment diagnostic found a reproducible ~2 ms of Windows networking initialization. Even eliminating it in a private dependency variant left the p95 overhead above the unchanged +8 ms comparison. A minimal launcher would require a new architecture.

## Design and custody

The starting checkout was C:/mex-test-tmp/da2/join. All generated files, child homes, temporary folders, build outputs and fixture databases stayed under this directory. No real hook session, network access, installation, checkout edit, machine configuration change or test override was part of this run. The inputs were a synthetic registered checkout, a local TypeScript file, and a single Claude Code PreToolUse Read. Neither branch contacted a client. The source hash manifest stayed identical across the builds and post-measurement check. Scratch consumed ~31.4 MB.

- `prepare.py` builds with the installed Go 1.27.0 windows/amd64 v1 toolchain, CGO disabled, single build worker, GOPROXY off, isolated environment and the pinned local module cache. `reader.py` provides read-only access to existing content-addressed public Go build entries by digest. It verifies the hash on a hit and accepts no cache writes.
- `deployment.exe` uses the production target, tags, trimpath and stripped linker flags with the checkout version 0.9.0-beta.2.1. The private build also disables VCS stamping, enforces read-only modules and uses one worker. This is a diagnostic rebuild, without any claim of identity to distributed package bytes.
- `candidate.exe` changes only the dependency input via a private modfile and a reduced local source copy of golang.org/x/sys v0.49.0. The copy retains the Windows and CPU production sources needed for this target, including notices. It omits the unused SocketAddress.IP method and its net import. This is an incompatible experimental dependency, unsuitable for distribution. No external module or installed toolchain file was modified.
- `floor.go` comes directly from the unchanged cmd/mex-hook/timing_test.go floorSource. `measure.py` compiles that source separately and measures all three images. `source.json`, `sys-inputs.json`, `*.version`, `*.imports`, `*.json` and `comparison.json` contain source, image, environment, import, and script evidence. `comparison.json` pins the raw results and traces.
- Deployment SHA-256 `402e76ba0ddc12e550e3d302660f473edb3d1ecd92d1f92914f3bd11ab931d73`. Diagnostic SHA-256 `d3ad299af17c00d22a06be65c0b84bb6a08977364100891006a64adda6d76207`. Bare SHA-256 `b0c9d4ea3201cf264d1fbb60f8a9e43a72aed4cbd10c2903ad4ce042882522db`.

## Results and bounds

The 10 warmup rounds and 112 measured rounds each included all seven conditions. Within each consecutive group of 14 rounds the order rotated and reversed, balancing each position. Each child ran serially with GOMAXPROCS=2, a private environment and a separate home for each condition. Elapsed time includes launching the executable, writing input, reading output and waiting for exit. The unchanged Go test uses 200 samples and its own Go parent. Here a Python parent measured the production-style Windows build with matching fixture content and ordinal quantiles. These observations cannot substitute for the release gate. Full samples including warmups are in `profile1/results.json`. The measured pass with warmup took ~30.6 s.

| Condition | p50 ms | p95 ms | p95 minus bare ms |
| --- | ---: | ---: | ---: |
| Bare reply | 17.56 | 31.63 | 0.00 |
| Deployment version | 22.12 | 38.43 | 6.80 |
| Diagnostic version | 20.00 | 35.84 | 4.22 |
| Deployment read, no published counter location | 25.43 | 46.85 | 15.22 |
| Diagnostic read, no published counter location | 23.53 | 41.39 | 9.77 |
| Deployment read, counters enabled | 27.23 | 50.15 | 18.52 |
| Diagnostic read, counters enabled | 25.30 | 48.73 | 17.10 |

Both counter-enabled profiles ended at 98 committed and 24 pending hook calls, exactly 122 including warmup. Each showed one measured positive database-count delta at zero-based round 87. Observation used a read-only SQLite connection between calls. Every ordinary invocation returned its expected bytes, success status and empty stderr. No hook error file was created. The count confirms accounting, with no inference about how many earlier flush attempts deferred.

The paired medians of deployment minus diagnostic were 2.02 ms for version, 2.11 ms for read, and 1.87 ms for read with counters. Descriptive 95% bootstrap intervals over eight complete 14-round blocks were [1.58, 2.43], [1.64, 2.76] and [1.62, 2.12] ms respectively. These are informal within-run uncertainty summaries from one machine. `link.py` uses 5,000 block resamples with a fixed seed. The bare p95 was nearly twice its median. Small tail differences are especially noisy. There is no evidence of a sufficient p95 improvement.

## Cause and supported alternatives

The deployment graph links net solely through golang.org/x/sys/windows. Its types_windows.go imports net for the return type of SocketAddress.IP. Go's net/fd_windows.go calls poll.InitWSA from init. internal/poll/fd_windows.go starts Winsock through WSAStartup. Separate GODEBUG=inittrace=1 version probes, six for each variant outside the timing rounds, show a median net initializer of 1.6 ms before removal. Most package times are near the clock resolution. The graph shrank by four packages and 13,824 executable bytes. The missing imports are net, internal/nettrace, internal/singleflight and vendor/golang.org/x/net/dns/dnsmessage.

`static.json` shows only kernel32.dll in the PE import directory for all three executables. The hook images share 48 identical static imports. Bare Go has 47, differing only by QueryPerformanceCounter. This static result excludes dynamic loads such as Winsock. The netgo tag selects a resolver and leaves Windows net initialization intact. The existing packaging already strips debug data and disables CGO. No supported flag was identified that removes this initialization while preserving the selected packages and behavior.

Paired deployment version minus bare has a median of 4.74 ms. Deployment reads add medians of 3.59 ms without a published counter location and 4.92 ms with counters, relative to the version path. The diagnostic variant still spends a paired 2.53 ms more than bare on version alone. These paired differences are descriptive. They need not sum to a gate statistic.

The only credible larger structural change would be a lightweight entry executable with a separately loaded full engine. The current module layout does not permit that switch with a linker flag.

- The hook, index, internal/filelock, internal/gitpath, modernc.org/libc and modernc.org/memory directly import x/sys/windows. Moving a counter flush alone leaves other imports intact.
- The existing delivery controller already returns before SQLite for an ordinary PreTool read. The hook still owes host detection, controls, checkout, pause semantics, heartbeat, deadline handling, optional capture and consent checks, and counters. The same event with output levers enabled can invoke outlineGuard in internal/hook/levers.go. An eligible existing ledger holdout may need to be read. A split must handle these fallback paths once with the original deadline and avoid duplicate processing.
- record/counters_pending.go already batches reads' counts locally, maintains a bounded file, claims by rename and defers failed database writes. A detached helper changes write ordering, liveness and failure semantics. Passing the event to a helper just for counters would needlessly cross a privacy boundary. A synchronous transfer must preserve full accounting, timeout and one-reply guarantees.
- Standard Go's syscall/exec_windows.go returns EWINDOWS for Exec. Windows cannot reuse Unix process replacement here. A helper would incur a new launch on full-engine paths. Go's internal/platform/supported.go excludes Windows plugins. A C-shared library would require a separate packaging and loading strategy beyond the existing CGO-disabled executable.

No launcher, service or altered release artifact was introduced. A future upstream dependency or toolchain improvement can be evaluated against the original strict test. A larger architecture change warrants separate design and acceptance criteria. This experiment leaves the earlier Windows release verdict unchanged.
