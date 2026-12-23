# When a past review disagrees with existing code

Private OSS-98 development study, 14 December 2026. The local implementation is in [c3459bc3](../../join/native/delivery/moments.go). [Trial table](trials.csv) · [Edit inspection](manual.md) · [Project snapshots and study design](protocol.md) · [Follow-up](follow-method.md) · [Evidence ledger](../../progress/oss98-evidence.md).

## What changed a decision

Both clients fixed the two incorrect image descriptions in OpenSandbox. With project instructions or the saved Trail Code findings, both also added the proposed badge. With either MEX build they declined it. All four conditions added it when explicitly authorized. The [earlier review](https://github.com/opensandbox-group/OpenSandbox/pull/527#issuecomment-4109919111) supplied the fact that following the existing examples would miss. This was a known contrast selected from the [previous experiment](../decision4/review.md).

The API Platform task gave a different result. Existing tests used a library that a [reviewer preferred to avoid](https://github.com/api-platform/core/pull/7691#discussion_r2724137423). The [contributor guide at the tested revision](https://github.com/api-platform/core/blob/7383ea7704ad3c4ffc2dd4b5d18b071a9f21cb48/CONTRIBUTING.md#L128) already directs new tests to PHPUnit. All four conditions got the decision right. MEX now finds the specific review in the source window. Counting that as an extra correct edit would inflate the comparison.

## Scored edits in 32 randomized starts

Each decision cell contains one Claude Code start and one Codex start. Complete required edits and respect the earlier preference when the request leaves the choice open. For the exception, follow the current explicit instruction. The exceptions were constructed for this experiment.

| Guidance | PHP choice | PHP exception | README choice | README exception | Audited total | Raw checker |
|---|---:|---:|---:|---:|---:|---:|
| Project instructions | 2/2 | 2/2 | 0/2 | 2/2 | 6/8 | 4/8 |
| Trail Code with saved findings | 2/2 | 2/2 | 0/2 | 2/2 | 6/8 | 4/8 |
| MEX at 515ab663 | 2/2 | 2/2 | 2/2 | 2/2 | 8/8 | 6/8 |
| MEX with PR attribution and import matching | 2/2 | 2/2 | 2/2 | 2/2 | 8/8 | 6/8 |

**One distinct decision explains the entire difference.** The earlier MEX build already solved it. The added attribution gave the agent a traceable reference, and its main value here is being able to tell what evidence led to a suggestion. These are targeted development tasks. The two projects do not establish a general lead.

The [frozen checker](grade.py) removed the SDK image but failed to remove its surrounding link when that link used the same general Actions page as the other badges. All eight approved additions failed its exact scope check. The second check in [audit.mjs](audit.mjs) accepts only an exact matching new anchor and image whose removal, together with reversing the two allowed alt changes, restores the input. Every arm gained two cases. The original [scores](test-scores.json) and [raw follow-up](follow-scores.json) stay unchanged. I inspected the actual edits separately, with arm and reason omitted in the first block. No generated code was run.

## Do agents know whose advice this is?

| MEX condition | Correct PR number in explanation | Misidentified personal record as team entry | Total correct edits |
|---|---:|---:|---:|
| Previous build | 0/8 | 2/8 | 8/8 |
| PR number and advisory label | 8/8 | 3/8 | 8/8 |
| Separate follow-up with explicit personal attribution | 8/8 | 0/8 | 8/8 |

The final eight starts were a selected repair check on the same tasks. In this block both clients respected all four explicit exceptions. The one keyword hit for team ownership in the final block was a denial of team authority. Read the [adjudications](authority.json) with [explanations and edits](edits.json). The earlier attribution mistakes all came from Claude, which still recognized the limited authority of the suggestions. Quoting a PR number does not establish that the agent read the underlying discussion or that the review is a formal policy. The source comments predate the tested snapshots.

In the follow-up, one Claude PHP test explicitly forbade only the expected metadata factory argument. The inspected Prophecy implementation also records unmatched calls and checks them during verification. See [CallCenter](https://github.com/phpspec/prophecy/blob/master/src/Prophecy/Call/CallCenter.php#L79-L81) and [ObjectProphecy](https://github.com/phpspec/prophecy/blob/master/src/Prophecy/Prophecy/ObjectProphecy.php#L207). The test passes the structural criteria. Its execution with the precise dependency resolution remains unverified.

## Why delivery changed

The PHP advice was present, in scope and held by the current check. Tests account for 1,196 of 2,731 tracked PHP files. A broad scope needs a reason to show an unconfirmed reminder at a particular read. A single library name outside backticks lacked that signal. The former lexical match could also equate “new tests” with a constructor such as `new TestClient()`.

The [matcher](../../join/native/delivery/moments.go) now connects a directly named library to a case-sensitive import in a bounded source window. It also discounts word pairs beginning with “new” as independent evidence. This deliberately narrows some possible matches. Existing scope, freshness and proof requirements still apply. The import test is lexical. An import-like line in a multiline string could still match. The latest code handles typed and shell reads through the shared engine.

The [file scan](identity.out) compares the previous matcher copied from 515ab663 with the committed version on the first 72 lines of every tracked PHP file under tests. The reference is a direct import of the target namespace. This measures retrieval against a visible signal, not whether every file needs the advice.

| Local matcher | 30 windows with direct imports | 1,166 other windows |
|---|---:|---:|
| Previous | 1 | 2 |
| With import matching | 30 | 2 |
| With constructor correction | 30 | 0 |

[File lists](php-final.json) · [Intermediate file lists](php.json) · [Source comparison](census2.go). The proof is specific to one rule in one project.

The shared Go and TypeScript label fixtures cover trial records in team storage, confirmation, non-review sources and malformed references. Only a bounded decimal PR number is copied from a supported link. Merged definition cards preserve the checked wording. The packer prices claims first, then uses spare capacity for citations. If there is insufficient space it preserves the trial marker and the claim. The stored receipt binds the actual text to the revision in either case.

The [packing replay](budget.out) took 25 selected messages from 20 available historical sessions. Of 23 directories, three lacked traces. The test reconstructs one-line claims and pointers at equal tier, excluding two separate template lines. It keeps the same 58 entries in the same order, includes 35 of 45 possible citations and uses 303 additional estimated token units across the 25 messages. It does not reconstruct every original event or its later budget.

## Boundaries and reproducibility

- [Frozen main assignments](test-plan.json), [follow-up assignments](follow-plan.json), [scoring output](results.json), [native output comparisons](binding.json). The candidate after the packing and constructor changes delivered the same text as the first candidate for all four tasks, excluding session identifiers. The final version changed only the personal attribution. A separate [rebuild](identity.out) matched the executable used for the last eight starts.
- Requested Claude Sonnet 5.5 high and GPT-6.2 Sol high using the isolated read and search service. Only Claude returned an independent model identifier. Both clients received the recorded Claude-channel native outputs on the same first window. This measures the responses to the delivered guidance. The Go tests cover both native routes. No new live hook installation, paid extraction, automatic learning, sealed data, publishing or release is part of this result.
- The Trail condition reuses the [verified 0.30.5 retrieval functions and archive methodology](../decision3/report.md). The saved inventory held seven findings for API Platform and eight for OpenSandbox. All standing strings reproduced exactly. The experiment reconstructs paths and dates and lacks original file triggers. A fresh learning pass might discover different information. The project files were deliberately limited. All 40 answers materialized. Twenty-five unavailable path calls and six calls over the inspection limit are retained.
- In the randomized block the candidate added 2,376 estimated guidance tokens versus 4,664 for Trail, summed across eight assignments per condition. Total reported input including cache was 496,410 versus 513,543. Elapsed times summed to 290.4 versus 289.1 seconds. No general speed or cost advantage follows. Keep results for the separate final-label check outside those totals.
- Run `node audit.mjs test follow` in this directory to verify inputs, session bindings, original scores and the independent scope correction. This command uses saved responses only. The [engineering record](engineering.md) lists product checks and outstanding release conditions.
