# Windows no-op startup diagnostics

Private local investigation on the existing C:/mex-test-tmp/da2/join/native working tree. Go 1.27.0 windows/amd64, GOMAXPROCS=2, CGO_ENABLED=0 and GOPROXY=off. No release tests, budgets, user settings, network behavior, counter code or CLI flags changed. All launches had an isolated temporary home and a fabricated local checkout under work/. No real user data, external services, credentials or models.

## Scope and result

The seven changed sources are pattern/names.go, brief/coverage.go, graph/store.go, index/imports.go, internal/gitstate/position.go, record/advisories.go and record/project.go. Together they defer 29 fixed expressions and the keyword map using sync.OnceValue. The first operation that uses a given expression now pays for compiling it. All matching, access order, nil guards, context cancellation, identifiers and values stay intact. The pattern helper receives only static literals. No change to the unrelated existing per-call entry validation in record/advisories.go.

The initial baseline.exe and start-timing.json were exploratory. The comparison below uses before.exe, pattern.exe and extended.exe with overlays mapping the exact seven input files. source/ and lazy/ preserve both sets. The pattern-only variant defers pattern/names.go only. The extended variant was selected and copied to the checkout only after focused validation. Hash guards rejected any conflicting edit and verified exact identity after copy. built.json records executable SHA-256 and *.source.json records source SHA-256. These are diagnostics on an otherwise active development checkout, so unrelated code outside those seven files was not frozen for the whole investigation.

## Direct measurements

Twelve GODEBUG=inittrace=1 version launches for each build show the following sums of median initialization bytes and counts across the six touched packages. The measurement covers those package initializers, not all Go runtime or per-event work.

| Build | Bytes | Allocations |
| --- | ---: | ---: |
| Original | 267,560 | 2,255 |
| Pattern only | 123,208 | 1,214 |
| All seven files | 2,480 | 67 |

This avoids 265,080 startup bytes and 2,188 startup allocations across those packages. A separate initializer microbenchmark in compile_test.go runs the original exact 21 pattern literals with keywords and eight remaining expressions in memory. compile.log records four trials each of 299–341 µs and 186–394 µs respectively, including allocation costs. It does not measure the deployed binary or end-to-end time.

Package net had the largest individual inittrace time, approximately 3.4 ms median for before.exe. deps.txt shows net enters through golang.org/x/sys/windows, independently required by both modernc.org/libc and modernc.org/memory and several native packages. Removing that cost would exceed this narrowly scoped change.

## End-to-end limitations

diagnose.py rotated and reversed the order of a synthetic local PreToolUse Read, --version and a bare Go executable. It warmed five rounds and recorded 56 more for each case. All commands had to reply exactly as expected and all ordinary launches had to keep stderr empty. The single static fixture had no pending work. Counters were disabled in the disposable child environment, so no inference about counter writes is warranted. Production timing tests were untouched.

Wall time on a busy host was noisy. The control was 43.18 ms median, 72.57 ms p95. The original Read was 63.86 ms median and 155.25 ms p95, compared with 63.64 and 140.85 ms for the extended version. The paired median Read difference was -1.529 ms with a rough rank interval of -8.817 to +6.044 ms. Version and pattern-only intervals also spanned zero. These results establish an allocation reduction, with no reliable whole-process speedup estimate and no timing gate result. See compare-timing.json and results.json for raw observations and all comparisons.

## Validation

- verify.py generated private test files and verify.overlay.json from the original literal values. Each package concurrently requested its matchers using eight readers, verifying non-nil identity on repeat, exact expression text and the same 178 distinct keywords. The first access test ran before each package's behavior tests. Existing cancellation and timeout cases remained green. No race-detector claim.
- verified.json and verified.log record 49 top-level checks run twice, 98 passes with zero failures/skips. Both test and vet exited 0 on the overlay. product.json and product.log record 40 focused top-level product tests after copying, zero failures/skips, and a second vet pass. internal/gitstate has no existing package tests, so the initializer was explicitly covered through the private overlay. git diff --check and gofmt -l were clean on the seven files.
- Timing thresholds and full release gates remain for the coordinating run. No architecture, dependencies or production tests were changed.

## Reproduction

Use PowerShell in the native working directory, with the environment above and the archived overlays. The before/extended pair replaces only the seven listed files. The original timing scripts use the built executable names and write diagnostics under this directory. Use new output names for timing data to retain these observations.

    $m='C:/mex-test-tmp/da2/audit/night-16/noop'
    foreach ($tag in 'before','pattern','extended') {
      go build -p 1 -buildvcs=false -trimpath -ldflags '-s -w' -overlay "$m/$tag.overlay.json" -o "$m/recheck-$tag.exe" ./cmd/mex-hook
    }
    python -B "$m/diagnose.py" trace recheck-before recheck-pattern recheck-extended
    python -B "$m/diagnose.py" recheck 56 floor recheck-before recheck-pattern recheck-extended
    go test -buildvcs=false -p 1 -parallel 1 -count 4 -run '^$' -bench . -benchtime 300ms -benchmem "$m/compile_test.go"
    $v=Get-Content -Raw "$m/verified.json" | ConvertFrom-Json
    $pkgs=$v.pkgs
    go test -buildvcs=false -p 1 -parallel 1 -count 2 -overlay "$m/verify.overlay.json" -v -run $v.regex @pkgs
    go vet -buildvcs=false -p 1 -overlay "$m/verify.overlay.json" @pkgs
    $p=Get-Content -Raw "$m/product.json" | ConvertFrom-Json
    go test -buildvcs=false -p 1 -parallel 1 -count 1 -v -run $p.regex @pkgs
    go vet -buildvcs=false -p 1 @pkgs
