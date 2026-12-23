# Session start ledger check

Local working tree C:/mex-test-tmp/da2/join/native based on d13c12fe2980aeb60870bc7c3fad9aaa730f9fc3, with preexisting uncommitted work. before.json and before/ preserve the starting sources for the ledger work. after.json lists SHA-256 for the four files touched in this pass. No schema, project settings, release thresholds, personal/shared access, telemetry or persistence changes outside the delivery operation. No commit or network access.

## What changed

A repeat of an already delivered brief could emit [mex start-unrecorded] when a writer was busy or the following surface notification failed. An existing once-only marker now suppresses only this fallback. The original error and any retractions still apply. It never authorizes rendering fresh receipts, confirming a failed commit or claiming a notice. Normal starts still attempt retention, gates, notices and the durable transaction. Earlier observations and the working-set lifecycle phase now carry the same marker identity for startup only.

The transaction retains prior marker presence from the pre-insertion snapshot. If a busy writer prevented that snapshot, a bounded exact-identity check on the same connection can find a committed latest-epoch marker while there is still time in the writer deadline. No second write attempt or new deadline. The existing unique random receipt and block confirmation for a first late commit is unchanged. Separate tests check project, checkout, host, session, subagent, marker and compaction.

Unchanged epoch state and unchanged command failure digests skip redundant SQL UPDATEs. Empty batches need no random receipt block ID. The measured trigger counts SQL statements, not filesystem I/O or wall-clock savings.

## Evidence

- red.log captures both duplicate failures on the original logic. New session and clear remained fail-open. The original count was three epoch updates for one start and two repeats.
- first.log captures the initial focused pass. command-red.log adds a successful command to the control, exposing the remaining redundant digest update.
- original-count.overlay.json reruns exactly the final one-start, two-repeat and successful-command count fixture against the original record/delivery.go. Its intentional failing result original-count.log reports five epoch updates. The fixed code records one. The fixture also checks receipts and tokens. repeat.log shows each of five new tests passed three times.
- focused.json and focused.log record 81 passing top-level tests, zero failed or skipped. Vet exit was 0 with no output. gofmt -l for the four files and git diff --check for both modified tracked files returned no findings.
- This is focused behavior evidence only. Tests in delivery use the existing extended behavior budget. Production writer busy timeout is still 200 ms, writer operation 250 ms, reader 100 ms. This is not a latency claim. If the database cannot open, the deadline expires before evidence exists, or the other transaction is still uncommitted, the unchanged fail-open behavior can still emit an unrecorded brief. No promise of global exactly-once behavior during database failure.

## Reproduction

From the original native working directory, with Go 1.27.0 windows/amd64, CGO_ENABLED=0, GOMAXPROCS=2 and GOPROXY=off. Reusing the original overlay intentionally produces a failing count test.

    go test -p 1 -buildvcs=false -parallel 1 -count=1 -overlay=C:/mex-test-tmp/da2/audit/night-16/ledger/original-count.overlay.json -run '^TestStartupRepeatedDeliveryAvoidsUnchangedEpochWrites$' -v ./record
    go test -p 1 -buildvcs=false -parallel 1 -count=3 -v -run '^TestStartup(Duplicate|MarkerIsBound|RepeatedDelivery)' ./record ./delivery
    go test -p 1 -buildvcs=false -parallel 1 -count=1 -v -run '^Test(Startup|StartBrief|SessionStart|BehaviorStartBrief|Delivery|Surface|Contention|QuarterBudget|CardSurfaces|FailingCommand|Compaction|BudgetRising|LaneExemption|Controller(Holdback|Closes)|RecoveryAfter|SecondCompaction|Resume|Rewind|SlowCarry|CodexCompact|Probe|Holdback|EpochBudgets|AdmissionUses|SimilarityBefore|OpenHooks(Fails|Reads))' ./record ./delivery
    go vet -p 1 -buildvcs=false ./record ./delivery
