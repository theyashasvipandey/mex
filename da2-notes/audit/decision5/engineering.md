# Verification for the review delivery update

14 December 2026, private OSS-98 engineering notes. [Study and audited scores](report.md) · [Acceptance history](../../progress/oss98-evidence.md).

## Code and checkout

The isolated implementation checkout is [join](../../join), on `da2/verify-delivery`. Both commits are local. The existing working checkout is separate. No upstream branch, PR, release, default, signed-in agent configuration or independent evaluation was changed.

- `c3459bc3` handles imported libraries in broad trials, avoids relying on “new” word pairs, distinguishes personal advisories, preserves labels when folding notes into definition cards, and gives source references only the space left by selected claims. It also recognizes the exact shorter form on resume, with the stored revision still checked. [Matcher](../../join/native/delivery/moments.go) · [Packing](../../join/native/delivery/pack.go) · [Regression cases](../../join/native/delivery/learned_trial_test.go) · [Shared label fixtures](../../join/native/delivery/entries/testdata/labels.json).
- `a7922be8` keeps the retry for known reads in the [share and upgrade Git helper](../../join/src/knowledge/share-plan.ts) and restricts writes to one 10-second attempt. If Git stops responding, MEX reports uncertainty and leaves the existing recovery state intact. [Failure injection](../../join/src/git-sites.test.ts).

## Checks before the final run

[Go package run](allgo.out) passed across the native module with the two process timing tests separated. [Focused checks](finalgo.out) passed with the constructor change. The [final native checks](verify.out) ran vet, both adapter paths, label parity, trial packing, resume, delivery, entry and hook tests on the explicit ownership build. The [identity check](identity.out) rebuilt the release-style executable with VCS stamping disabled and compared its SHA-256 with the one that generated the final eight messages. The subsequent Git change is TypeScript only.

The first [combined run](suite.out) passed 1,603 of 1,607 tests. I had supplied a global binary path, which broke three assertions about behavior when no native ranker exists. Its worker also had the preceding formatter loaded when the fixture changed. The [fresh run](clean.out) without that override passed all four of those tests and exposed two failures in sharing under load. One hit the existing 15-second test ceiling. The other reported that the branch already existed.

The [temporary repository check](share-check.ts) creates a branch once and simulates losing the answer immediately after success. Before the change, Git was called twice with limits of 1.5 and 10 seconds. The second call reported a duplicate branch. The original failing suite had no subprocess trace, so this is a reproduction of the failure mode and not proof of its cause in that particular run. After the change, [the logged check](gitcheck.out) shows one 10-second attempt, a branch at the expected commit and a GIT_SLOW result that explicitly leaves the outcome open. The simulated timeout does not require a real wait. Seventeen Git tests, static type checking and the Node build passed. No changes to test ceilings or timing policy.

## Verification commands

Run in the isolated product checkout, using PowerShell. The [fresh suite script](full.ps1) uses the normal opt-in real binary tests without forcing a global hook path. Its output goes to [share.out](share.out) and [share.err](share.err).

~~~powershell
npm.cmd run build:node
node node_modules/typescript/bin/tsc --noEmit
$env:MEX_TEST_REAL_HOOK_BINARY='1'
node node_modules/vitest/vitest.mjs run src/learn-deeper/__tests__ src/knowledge/__tests__ src/upgrade/__tests__/branch-date.test.ts src/upgrade/__tests__/plan-git.test.ts src/git-sites.test.ts src/git-run.test.ts --maxWorkers=4
Set-Location native
$env:CGO_ENABLED='0'
go vet -p 2 ./...
go test -count=1 -p 2 -skip '^TestNoOpTiming(WithCounters)?$' ./...
go test -count=3 -p 1 -v ./cmd/mex-hook -run '^TestNoOpTiming(WithCounters)?$'
~~~

The [two-platform script](after.ps1) serializes the Windows and WSL2 measurements after the functional runs. WSL2 uses the same test logic with Linux binaries built by the installed Windows Go toolchain. The [diagnostic](profile.py) measures matched whole processes in randomized order. It checks every empty response. Its previous binary is the one built before these changes, and its loaded condition invokes the final executable with no event. The separate startup experiment is descriptive. The unchanged test controls release.


## Final verification at a7922be8

The clean run passed **1,627 tests in 118 suites** in 535.53 seconds on Windows, including all 16 sharing tests. This reran both affected sets in a single pass with the normal environment. No tests were removed, and the original timeouts were retained. See [suite log](share.out) and [type checking, Git reproduction and Node build](gitcheck.out). The Go run included 38 packages with tests. The last TypeScript-only commit left the verified native source unchanged.

### Strict process timings

[Raw log](timing.out). Three rounds per operating system and counter mode. Each round measures 200 invocations and its paired bare executable. The test passes when p95 is at most 17 ms or at most 8 ms slower than the bare executable. The exit code printed at the very end belongs to the Linux step. **The Windows step failed.**

| Host | Counters | Round 1 p95 | Round 2 p95 | Round 3 p95 | Passes |
|---|---|---:|---:|---:|---:|
| Windows amd64 | Off | 27.22 ms | 26.60 ms | 26.91 ms | 0/3 |
| Windows amd64 | On | 32.53 ms | 30.04 ms | 29.56 ms | 0/3 |
| WSL2 Linux amd64 | Off | 9.07 ms | 8.47 ms | 8.25 ms | 3/3 |
| WSL2 Linux amd64 | On | 9.75 ms | 8.76 ms | 8.86 ms | 3/3 |

Windows missed by 8.85–14.99 ms over bare, including 0.85–6.99 ms above the fallback allowance. The Linux result says nothing about native Windows process costs.

The [Windows diagnostic](startup.out) rotated 200 matched blocks after ten warm-up blocks. The median paired difference between the new no-op and the parent no-op was +0.207 ms. A descriptive 95% bootstrap interval was −0.189 to +0.608 ms. Loading the linked executable without an event added 5.998 ms over the bare process by paired median. Handling the event added another 2.730 ms by paired median. These medians are separate from the p95 release gate. The largest delay occurs before any decision about a learned entry. The earlier [startup experiment](../../scratch/join/quiet-startup/README.md) also failed the counter-enabled budget after deferring regular expressions.

**Keep release on hold.** The result warrants separate work on process initialization and the path that records counters. Do not remove counters, bypass checkout and privacy checks or weaken the timing test to obtain a pass. The controlled project results cannot replace independent measurement of fresh extraction or model costs. No startup architecture change was included here.

Run `node record.mjs` from this directory to verify the [file manifest](manifest.json) against the isolated checkout at the recorded revision.
