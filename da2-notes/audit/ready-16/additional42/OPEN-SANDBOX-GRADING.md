# OpenSandbox public evidence, v42

The original plan stopped before exposure at evidence.mjs line 105. In the production job, writeLocalRules in src/learn-deeper/pipeline.ts deliberately skips the ordinary note proof for folder mirrors. Two of 69 saved notes have this route. The other 67 have ordinary public proofs. This was a grading adapter assumption. The stopped plan log is preserved.

The XLS grading implementation and its existing pins remain intact. Use grade-open.mjs and evidence-open.mjs only for OpenSandbox. This adapter adds a mandatory, hash-pinned verification receipt, pins the saved result and all public inputs, and binds the same original judge, card format, rubric hash and scoring logic. Existing input data, product code, original sources and prior runs were left unchanged. No model call was made to prepare or verify the plan.

## Offline reproduction

Run in ready-16/additional42 with the original v42 production modules and local objects available.

    node --experimental-transform-types --disable-warning=ExperimentalWarning verify-open.mjs
    node grade-open.mjs plan opensandbox

The first command reconstructs and compares the receipt. It needs the original modules because it replays deterministic checks. The second command uses the frozen receipt and verifies the existing plan, including every item and both families. It does not rerandomize an existing plan. The original grade.mjs continues to serve XLS. The separate authorized operator can run the following commands for this plan.

    node grade-open.mjs run opensandbox codex --authorize
    node grade-open.mjs run opensandbox claude --authorize
    node grade-open.mjs score opensandbox

## Verification boundary

- The original run, product module manifest, preflight, results and input snapshots have pinned SHA-256 digests. The source and origin both identify opensandbox-group/OpenSandbox on github.com, visibility public. The local Git remote and detached HEAD agree with that archive. The pinned revision is f4a000d68917e64ce6394134c4935189deabca6c with cutoff 2026-05-22T23:59:59.584Z. No sessions were inputs.
- The verification step disables network fetches and lazy Git fetch, reads only local public history, and checks all product module hashes against the run. Each rendered note must exactly match its parsed raw file, review ID, text and status. Every subsequent plan or grading invocation checks all 69 note hashes and the frozen results and evidence inputs before any judgment.
- All 86 prose source references verify by archived identity, link and hash. This includes the specific line and comment hash on individual review replies, the pinned documentation path and hash, and the exact recent-discussion record. The six recent decisions use only the specifically cited records. The earlier same-PR fallback could match a different comment with identical wording. All 64 nonempty quotes occur in the cited public sources after whitespace normalization. Every observation quote must match its cited candidate. The three notes with no quotation retain empty quoted fields and their available evidence.
- Two public documentation notes had stale proof hashes after practice refresh. They end in 9fd8 and 9b22. Restoring only the original practice field to its unchecked verdict in memory verifies both exact original proof hashes. Replaying production rescorePracticeNotes reproduces both saved files byte for byte. No text or scope edits, rewritten proofs or generic hash exceptions were permitted. Existing product proof readers may still treat these current raw records as stale. This adapter check does not change product behavior.
- The two Git-only entries must have no ordinary proof, observation, or quote. The original production historySample, readMirrorGroups, mirrorProposal and producerEntryId must reproduce the saved note IDs, wording, scopes, source commits, labels and support. Both groups were recovered. Each cited commit must appear in the public history sample and be an ancestor of the pinned commit at or before cutoff. The cards contain a neutral summary of the history observation, with a concrete path pair, filename stems and co-change counts of 11/46 and 11/23. No quote or human mandate was inferred. Historical co-change alone does not establish that the recommendation is correct.
- The 69 notes are all distinct. The 67 prose notes include 46 review, 15 documentation and 6 recent. Of those 66 are active and one proposed. Both mined notes are active. Report prose and activeProse separately from mined, plus all 69. The plan has seven panels per family, 14 total and 180,298 input characters including the repeated rubric. A valid proof establishes provenance, without establishing usefulness or fidelity.

## SHA-256

    verify-open.mjs                   6b96a896716b5dbcd2d1bbf7179dd1876799e7118bfdacf463ca1f1fba79a788
    opensandbox-public-provenance.json 0587c12dd6e7ef3088895739b32db9858c51b81145c2d18856ee318d71864666
    grade-open.mjs                    861fb617ca9ab9b9f9da9c1456c738a0f210558ee56b4b37fccedd684b2bf686
    evidence-open.mjs                 925a77082bf65967ba4a1db56579f7f241cf26904c90674bd5c4d159c8a0ed4a
    results.json                      8172a1f33e404106c849ebe8721c93cf4bcd343b9468bf66d3eab4475072cd68
    rubric                            f4f0888a3bb77e71b997d2c70742c59434893443ecd367c9fc201ac3ff4d4edb
    v42-opensandbox-fresh/plan.json   abf309b2abfd30a47b1ed96c4bddf1e77229c93c7476117b0aa6b822e63fff52
    serialized manifest digest        4738cd9d444f581d8d825d3d714afeac3195bb7edc5c772c049101ff86102a68

