# Assisted reference extraction for six development tasks

This is an input study for the frozen Trail Code reference component at 8d589dd374a45d8292919ba81d34c08ca1656ca8. The source selection deliberately gives the reference the relevant earlier PRs and exact comments already associated with each target in the MEX historical developer inventory. This is favorable evidence selection and can also bias the sample toward the MEX inventory. It does not measure independent source discovery, the installed Trail CLI, native retrieval, learning coverage or agent code quality. Use the license and code pins in ../../advance-15/study/ with the earlier methodology in ../../outcome-16/reference-study/.

The locked request plan SHA-256 is 92500ccfba5f487a1508b86851ecdee160b93f79252603bd32c37c6bd6cd6371. The driver SHA-256 is b2910f96928f65c896c9ac35b9762114d95a92443efa102d659411148e9d558c. Offline preparation and consistency checks alone do not produce findings. Any results require distinct saved receipts.

## Provenance

The protected development inputs come from the six cases in ../holdout/locked.json, with no use of a reserved release evaluation. anchors.py checks the frozen manifest, public visibility, exact record fingerprints, stored reviewer digests, SHA-256 comment hashes, observation node IDs, support lists, PR titles and calendar days. It checks local Git ancestry from each supporting merge to its learning pin and from the pin to the later task parent. It writes metadata to sources.json and tasks.json. Neither contains the repair prompt, tests, note text or solution. SQLFluff #6635 is common to two tasks.

The original databases store 12 target-source nodes. Only one selected stored quotation matched its full recorded source hash, as limits.json records. The recent-PR dumps did not contain those 12 IDs. The attached read-only GitHub connector was therefore used to retrieve the original public PR and exact comment records. public.json is the restricted, hash-pinned projection of those public responses. No unrelated discussions or raw reviewer names are retained.

For each number in sources.json, read the public PR through GitHub fetch_pr and check merged status, exact merge SHA, title matching the local squash subject and merge instant. For inline comments use list_pull_request_review_threads to match the stored thread and comment GraphQL IDs plus the numeric comment URL. Retain the exact comment body, creation/update instants and public path. For conversation comments use fetch_pr_comments and the unique issuecomment URL and numeric ID. The connector's timeline lacks GraphQL node IDs, so conversation IDs come from the archived source mapping. For every comment match the original body SHA-256 and reviewer digest before dropping the login. The digest is SHA-256 of the literal reviewer, newline, lowercased repository slug, newline and lowercased login, matching src/learn-deeper/harvest/evidence.ts at historical build 99a2ea6f8f2f98adc396ed4785e50dade96ff97c. The original harvester in harvest/forge.ts assigns the line reviewer to verified writers other than the PR author. The single reviewer per source is preserved by triage.ts. This uses historical standing, not a new write-access check.

All 12 comment hashes, reviewer digests, URLs, creation times and all 10 merge SHAs matched. All last-updated times were at or before PR merge and strictly before each later task parent day. No current source status was written into any product or source checkout. The archived, public and prepared portions are kept separate. Rechecking the archived raw login hashes or remote timestamps independently requires consulting those public URLs again.

## Protocol

derive.mjs preserves the pinned reference prompt builder, parser, evidence checks, schema as text, prior receipt checks and no-tools subscription launcher. The source adapter is in inputs.txt. It uses only the 12 verified comments from the 10 supporting PRs. It omits optional thread diff hunks and acted-on markers because matching historical context was unavailable. It does not infer a historical action from today's thread resolution or from a generated observation. The earlier reference diagnostic also accepted PR descriptions, summaries and other maintainer comments. These six tasks receive only the archived matched comments. This narrower evidence protocol must be disclosed when comparing results. Text is trimmed and cropped at the same 800-character comment limit, with no task-specific prompt changes. Click #3079 exceeds that limit. No reviewer handles appeared in the selected text.

| Tasks | Public supporting PRs | Matched comments | Request |
| --- | --- | ---: | --- |
| h01 | pallets/click #3079, #3030 | 2 | ad5628bd841f4fec |
| h02 and h03 | sqlfluff/sqlfluff #6635 | 2 | c70b8a3a784c9413 |
| h04 | open-telemetry/opentelemetry-python-contrib #4203 | 2 | 7b44f1229aa8744e |
| h05 | open-telemetry/opentelemetry-python-contrib #3589, #3665 | 2 | 821b2a5df37e43a5 |
| h06 | open-telemetry/opentelemetry-python-contrib #4499, #4219, #4325, #4155 | 4 | 08922d1e3c4c82d0 |

Each call includes only the review digest and the common rubric/schema. The client sees no hidden labels, target IDs, task description, controls, tests, parent metadata, post-change code, human decisions from the current evaluation or MEX-generated prose. Two SQLFluff cases use exactly the same two comments, request and eventual receipt. Deduplicate costs by call ID. No comments were added to compensate for weak outcomes.

## Checks and bounded execution

The old input and quote-verification replay reproduced all six historical reference requests, raw responses and 40 retained findings. The earlier seven-task program also passed its offline check. prior-check.log, plan.log and check.log preserve these checks. Use the node scripts from this directory. No client is used by anchors.py or check.

    python -B anchors.py
    node reference.mjs check 92500ccfba5f487a1508b86851ecdee160b93f79252603bd32c37c6bd6cd6371

For the coordinating agent only, the separately authorized run is

    node reference.mjs run 92500ccfba5f487a1508b86851ecdee160b93f79252603bd32c37c6bd6cd6371 --authorize

It uses five unique sequential signed-in Sonnet 5.5 high-effort requests in empty directories with tools, session persistence, MCP sources and API environment keys disabled. No new subscription call was made during preparation. The 21,677 combined prompt characters include five copies of the rubric. Historical receipt totals for seven prior requests were 2,923 to 5,770 tokens per request, including caches and output. Rough proportional range is 15–29k tokens across five requests. Actual usage can differ. The prior launcher enforces 900 seconds and a 24 MiB reply buffer per request with no explicit token ceiling. A partial attempt requires manual transport inspection. Do not replace a returned sample.

The offline score command checks the request hashes, expected actual model, empty tool and denial history, normal exit and server tool-use counters. It applies the same reply parser, quote placement, learning and review verification as the prior study. These checks establish quote presence, not semantic truth.

    node reference.mjs score 92500ccfba5f487a1508b86851ecdee160b93f79252603bd32c37c6bd6cd6371

## Completed offline receipt and payload check

After the coordinating run, advisories.mjs invoked only the offline score mode. It verified five unique signed-in Sonnet 5.5 receipts. All five parsed, eight raw findings passed the pinned quote checker, and all eight contained non-empty forAgent instructions. The second SQLFluff task reuses both instructions from the first. The five unique receipts account for 10 input, 6,134 output, 6,565 cache-creation and 4,348 cache-read tokens. Total reported tokens were 17,057, with 62,498 ms summed receipt time. These figures exclude downstream solvers and give no billing or latency guarantee.

results.json SHA-256 b3372bc1341757d1e6d6ebcebfa2b31a8585c8db962f3e17c48296e3db0ca657 contains 12 prompt rows. Claude Code and Codex receive identical instructions in parser order. Per task the counts are 2, 2, 2, 1, 2, 1. The bodies contain only forAgent prose. One inline PR-number reference in h01 was replaced with “that PR” after consultation, preserving the temporal qualification. Every other instruction and all version numbers are unchanged. Raw findings and quote receipts remain unmodified. No relevance filtering or natural parenthetical removals occurred.

The adapter checks the exact trailing-parenthesis replacement used in client.mjs, sessions.mjs and confirm.mjs. It verifies that every line survives that replacement unchanged. verification.json records the source and output hashes, single metadata transformation, prompt and advisory signatures and receipt totals. No matching solver payload was found in the prior main or repeat plans. The unrecorded fields are empty for client compatibility. There was no native reference delivery or delivery ledger. These inputs are assisted extraction only. Quote verification does not establish correctness, relevance or a successful repair.

The write-once adapter can recheck unchanged inputs with node advisories.mjs. It refuses changed serialized output. It does not start a model client or solver.
