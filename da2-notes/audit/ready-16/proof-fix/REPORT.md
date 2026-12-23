# Practice-only edits and exact source receipts

Private, offline overlay on the pinned public learning run. Product files stayed unchanged. No live service, agent, model, remote fetch or new product job was involved.

## Finding

OpenSandbox saved two documentation rules with the initial practice verdict unchecked. A finish-stage pass derived the missing checks from the instructional sentence. Even though neither verdict changed, the serialized note bytes did. The update carried ownership only for mined folder mirrors. Both the source receipt and producer publication receipt continued to name the original bytes. The learning job's successful result did not imply that later proof reads still succeeded.

The public archive contained 65 exactly matching ordinary notes, 2 stale documentation notes and 2 Git-only folder mirrors by design. The companion XLS archive had 41 matches and no stale notes. Those counts measure only these two snapshots.

The two affected OpenSandbox IDs were mx_deep9223cba5e6f6e5eb9ba7273caa9b9fd8 (base branch) and mx_deepcf431bfbb3c6c167ee37eeb0c6229b22 (commit message). Their original saved metadata was reconstructed in memory by replacing only the practice field with its unchecked verdict. Both the original gate and source hashes matched those exact bytes. Replaying refresh without a client then reproduced each archived file byte for byte.

| Isolated outcome on the two real notes | Pinned v42 | Overlay |
| --- | --- | --- |
| Accepted by learningProof | 0/2 | 2/2 |
| Included in priorNorms | 0/2 | 2/2 |
| Retained pinned documentation section link | 0/2 | 2/2 |
| Share manifest could retain source coverage | 0/2 | 2/2 |
| Producer owns the exact revision | 0/2 | 2/2 |
| Same-ID gate proposals accepted unchanged | 0/2 | 2/2 |
| Different-ID proposals with identical claim dropped | 2/2 | 2/2 |
| Stored note bytes changed by replaying the same proposal | 0/2 | 0/2 |

The original recall link fell back to CONTRIBUTING.md. The isolated test exercised sourceLinks, which the held recall path calls. It did not evaluate native check verdicts, measure hook recall, or assert that these claims should be delivered. No change to evidence judgments or case grades is implied. The original same-ID drop explicitly said the entry had been edited outside the producer. The new behavior preserves the existing note and permits the ordinary unchanged publication path. Exact duplicate suppression remains in place. Loss of prior context can affect the next writer's support and deduplication decisions, but this test did not run that writer. The share check exercised approvedCoverage without sharing anything. Documentation by itself is insufficient for stable team retirement identity in sourceIdentity, so no finding of lost source-only retirement for these two examples is warranted.

## Recommended prospective fix

- In src/learn-deeper/practice-refresh.ts, carry both receipts for changed learned entries inside the existing publishNotes metadata transaction. Inspect changed bytes, including unchecked-to-unchecked metadata enrichment.
- In src/knowledge/gate.ts, verify previous gate and content proof hashes independently. The latter uses the existing strict readProof function in src/learn-deeper/coverage.ts. Update only preexisting, valid, exact receipts. The stored source, origin, visibility, references, status, evidence, claims and scope are preserved. No new receipt is inserted.
- In src/learn-deeper/pipeline.ts, record the note and matching receipt transitions through the existing cancellation journal. Earlier versions could leave a changed file after cancelling an update to a preexisting note. Receipt updates and the file swap roll back together on errors.

No backfill is performed. Previously stale proofs and user edits stay untrusted. Correcting existing stale notes would require separate independently validated migration evidence. This patch neither guesses the old practice value in production nor allows matching on normalized note content. The archival reconstruction above is solely a test fixture validated by independent preexisting hashes.

## Checks

The portable regression case in test.patch was red on the pinned product (17/18, failing only the new case) and green on the overlay (18/18). An initial overlay run lacked the test's read-only copy of practice-derive.ts for its existing source-inspection check. The unchanged copy was supplied before the recorded pair. TypeScript 5.9.3 checked syntactic and semantic diagnostics for the four edited modules and the changed test, zero findings. Both patches passed git apply --check against the pinned working copy. No full suite was run here.

The additional isolated public replay checked idempotence, manual edits, missing receipts, malformed JSON, invalid proof schema, an independently stale gate, an independently stale proof, preexisting stale data, injected SQLite failure, cancellation on an existing note and cancellation on a newly published note. The cancellation replay used the production journal helpers with the candidate callbacks. It did not run an entire learning job. Each isolated database and project stayed under this scratch directory.

## Files and reproduction

Use this folder as the working directory, with the pinned v42 tree and original additional42 public inputs available. The script verifies pinned v42 source modules and injects only the four candidate files in memory. Three non-exported functions are exposed to the measurement script in both arms. For each replay the loader reads 192 modules. The one extra beyond the captured production module manifest, recall-learned.ts, is hashed in both results.

    python -B prepare.py
    python -B prepare_test.py
    node --disable-warning=ExperimentalWarning replay.mjs before
    node --disable-warning=ExperimentalWarning replay.mjs after
    ./test.ps1 before
    ./test.ps1 after
    node focused-check.mjs

The before test command should fail precisely the new regression case. The after directory includes one unchanged practice-derive.ts file needed by the source test. Apply only the two patch files when the product pin is released and the owner has approved. Each patch and both JSON replay outputs are fingerprinted below. manifest.json records the source file hashes. before.log and after.log record the serial Vitest results.

    proof-refresh.patch   ad85c655f87cb5e2944ce083046b03bab74a2b7684962319a4936bbb5ba5e394
    test.patch            8bb5a6d123d503e40d9d0ced54e7c2286c8d8bdb647705a74b27275b0486acbd
    before.json           0f0151ec25f0e56d7cc14d7a120be1d19a92c33f89f435da5657507b1c8ff365
    after.json            cde37223c69ac051f02c6b2a6758439f22da0bd6d373dd71079a9b34e5bdccf5

