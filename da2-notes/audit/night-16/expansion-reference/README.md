# Seven additional assisted reference inputs

This is the second developer cohort. It uses the same pinned Trail Code reference component, rubric and parser as ../reference. Its revision is 8d589dd374a45d8292919ba81d34c08ca1656ca8. The aid is deliberately strong. It sees exactly the earlier public review comments associated with the MEX target, bypassing discovery and retrieval. That may favor this reference, while selecting tasks against existing MEX notes may favor MEX. There is no claim about standalone CLI behavior, learning or production coverage.

**Ready input** [results.json](results.json), SHA-256 c0a7365d32c6846fe6df7e2bbc014bf863f8c6cb2c0edbaa23845742c3a42775. Fourteen host-task rows with the full verified instructions in parser order. Unrecorded lists are empty for solver compatibility. No delivery ledger exists for this arm. No solver, client or judge launched during this independent preparation. A separate coordinator ran the signed-in extraction calls.

## Evidence chain

The original task lock SHA-256 ae75e2ab9343e9215aa4fa06b49e907c75bc4eb4ea2a3e0647796414a8543429 includes cases hash 7ed9e499647c90383aafcbfe6496fa87c52fd8ab04d6dbfbf4bc21276c024f6c. [anchors2.py](anchors2.py) requires the prior cohort inventory hashes and historical run, record, public visibility, exact target links, comment IDs, body checksums, reviewer digests, parent dates, titles and commit ancestry. It reads the archived record immutably. The original anchors.py stopped before producing output when it encountered two observations for one discussion node in Click #3030. They have identical source metadata, type, pull and timestamp but different quote spans. The final extractor requires those fields to match exactly, and counts the original discussion only once. A single archived selected quotation matched the full original body hash. No partial quote stood in for a source.

After the lock, the read-only GitHub connector retrieved the twelve public PRs and matched each selected discussion with its original source. [sources.json](sources.json) lists exact scope, URLs and expected hashes. [public.json](public.json) contains just the minimal matched public projections, SHA-256 ce7e3b0bba0a15732a1f9817bbc7f9a566d2c4d259dd01e43b6450cd130feaa8. No unrelated discussion, raw logins, solution patches, later edits, task prompts or tests went to the extraction client.

* For each PR use fetch_pr for public URL, merged status, merge SHA, merge time and title. The local subject is the title followed by the PR number.
* Ten inline comments use list_pull_request_review_threads. Match the archived GraphQL thread and comment identifiers, the numeric URL, body, path, author and creation/update times. Click #3023 uses fetch_pr_comments with its exact issuecomment URL and numeric ID. That timeline lacks GraphQL node IDs, so the original node mapping there comes from the archive.
* SQLFluff #7513 is a review summary. The normalized review and REST review provided the original GraphQL and numeric IDs, body and submission time but no update time. The raw GitHub REST issue timeline on /repos/sqlfluff/sqlfluff/issues/7513/timeline?per_page=100 via the read-only fetch connector provided the reviewed event with both submitted_at and updated_at. The exact node, URL, hash and reviewer matched. Both recorded times were 2026-02-20T16:22:17Z before merge at 21:57:06Z. No timestamp was imputed. The original outcome-16/reference-study and component support the review label.
* For every comment, compare SHA-256 of the unmodified body and of the three newline-separated fields reviewer, lowercased repository and lowercased author login. Drop the login after checking. Remote reviewer verification can be repeated against the recorded URLs. The local driver rechecks every stored hash, time and source mapping. Each retained body had at least 20 characters, with creation and update at or before merge and strictly before the task parent day.
* [reference2.mjs](reference2.mjs) reproduced the prior six requests and 40 retained findings before forming the new plan. It retains the existing trimming, mention masking and 800-character limit. All twelve bodies fit. Source sets are restricted by both PR and exact archived node for each task. The component sees no task ID, target note, solution, grade or metadata beyond the public review digest.

## Inputs and receipts

| Task | Supporting PRs | Request | Retained lines |
| --- | --- | --- | --- |
| h07 | Click #2902 | 031af5c4e14ca889 | 1 |
| h08 | Click #3030, #3023 | df7df7da80b7392c | 2 |
| h09 | SQLFluff #6804 | de5b561ef9929a4b | 0 |
| h10 | SQLFluff #7513, #7311 | 06ecda215a61ef95 | 1 |
| h11 | OTel #4499, #4219, #4325, #4155 | 08922d1e3c4c82d0 | 1 |
| h12 | OTel #4499, #4142 | 0925354ea466a537 | 2 |
| h13 | OTel #3667 | ecf2c568539bffa1 | 1 |

All seven receipts parsed. All eight findings passed the quote checks and had non-empty forAgent instructions. Quote verification does not establish usefulness. The valid empty h09 result remains empty. The h11 request, full rubric, input, model and plan are byte-identical to h06. [reuse2.mjs](reuse2.mjs) checked and copied only this extraction receipt before the coordinating run. There is no reuse of solver answers across tasks.

[verification.json](verification.json) reports both gross and fresh counts. Use fresh only for incremental usage. The six new receipts contain 12 input, 5,500 output, 5,797 cache creation and 6,522 cache read tokens, totaling 17,831. Summed receipt time is 65,995 ms. The reused receipt would add 3,452 tokens and 11,392 ms. Do not count it twice. The timer measures reported extraction receipts, excluding downstream solvers. No inference about billing or user-facing latency.

[advisories2.mjs](advisories2.mjs) checks both actual extension client normalizers and all pinned programs. No inline PR identifiers were present and no natural prose was removed. Both hosts receive the same original lines. The coordinator controls any exact normalized input reuse within a task and host.

## Offline checks from this directory

Only the suffixed drivers were used for the completed reference. The earlier unsuffixed drafts are retained for provenance. These commands check the existing data without starting a client.

    python -B anchors2.py ae75e2ab9343e9215aa4fa06b49e907c75bc4eb4ea2a3e0647796414a8543429
    node reference2.mjs check a597e6947c15a3507fe364de8213ab5964ba2012c3dcd6843d52de881c8dcf79
    node advisories2.mjs a597e6947c15a3507fe364de8213ab5964ba2012c3dcd6843d52de881c8dcf79

After public source verification, the plan was created with reference2.mjs plan and the original task lock hash. reuse2.mjs took the frozen plan SHA. The coordinator supplied all remaining receipts. The adapter verifies findings SHA-256 ea7661d008f39483a93dc00f2bfd874b3eed0a642877e35483a8521b9e08aeb2 and rechecks the saved receipt model, status, tool history, parser, quotes and hashes. Previously generated data are write-once.