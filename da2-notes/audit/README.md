# Offline learned advice audit

For a fresh paired run of selected practice PRs, see [v3 practice results and commands](practice-report.md). The commands below analyze the older v2 dumps.

Run from the da2 directory with Node 24. The scripts read only the existing dev and v5 practice kits and the matching current replay directories. They write only audit/<tag>.json. There are no model calls.

```powershell
node --test audit/evidence.test.mjs
node --experimental-transform-types audit/check-hashes.mjs
node audit/audit.mjs int
```

The last command exits 2 for partial data, including excluded repos, unusable sessions and missing grades. It still writes the diagnostic JSON with build identity, per-repo hashes, counts and per-PR evidence. Rerun after the background jobs finish. The optional hash check compares against the original kits and requires the unchanged int checkout at d8f90b4e. All 465 hashes matched.

## Final integration replay at 06:46 IST on 14 December 2026

All 16 dumps qualified on d8f90b4e. The 2,231 sampled sessions include 2,224 with an observed edit. Seven lack an edit, including one session with a graded objection. This snapshot replaces the earlier partial counts for integration only. The candidate comparison uses a different sample and is in [practice-report.md](practice-report.md).

| Outcome | Claude grades | Codex grades |
|---|---:|---:|
| Human objections | 713 | 713 |
| Clean early matches, subset of all early matches | 19 | 23 |
| All early matches | 20 | 23 |
| Modeled file only | 0 | 0 |
| First complete match later | 9 | 10 |
| Coverage unknown | 256 | 251 |
| Known match omitted | 67 | 73 |
| No covering entry in fully graded inventory | 360 | 355 |
| Unusable | 1 | 1 |
| Wrong early texts summed across PRs | 60 | 145 |
| Early texts with incomplete harm grades | 1 | 1 |

Every early match came from Devicon. Seven of nine later Claude matches first appeared at commit and two at Stop. Nine of ten later Codex matches first appeared at commit and one at Stop. Every grader lacked 4,438 inventory pairs, with only two missing pairs involving text the hook actually returned. These omissions and the seven sessions without edits explain the diagnostic exit 2. No repositories were excluded. See [int.json](int.json) for the machine-readable breakdown.

Across usable sessions, raw hook messages account for 1,230,386 estimated tokens and modeled file bullets add 1,030,197. Both include non-learned material. The repeatable conclusion is that early coverage on these traces depends on one repository. No real agent acted on the replayed messages.

### Which omissions could delivery alone address?

Using the same 16 development repositories, `node audit/inventory.mjs` checks whether even one existing rule was graded as covering the objection, factually sound and free of conflict with every human objection on that PR. It checks source and grading digests and reproduces the clean early flag independently for each grader. The shared count requires the very same entry to pass both graders. Each row counts one objection once. The current verdict, scope and feasibility of detecting an upcoming edit are deliberately ignored. Missing grades cannot earn credit. This is a diagnostic on existing grades, not a bound on what a new learning run could discover.

| Inventory test | All | Excluding Devicon |
|---|---:|---:|
| Human objections, including one unusable | 713 | 622 |
| Clean match available under Claude | 93 | 42 |
| Clean match available under Codex | 99 | 45 |
| Same clean entry under both graders | 79 | 32 |
| Of those, early | 18 | 0 |
| Later only | 7 | 7 |
| Pointer only | 7 | 2 |
| Withheld file instruction only | 4 | 3 |
| No matching occurrence | 43 | 20 |

Do not force these instructions into the session. An absent rule might have failed a valid freshness or scope check. This evidence argues for measuring extraction and provenance on fresh learning runs separately from changes to delivery. See [per-repository counts](../scratch/join/inventory9.log).

The independent scoring chain finished at 06:49 IST. Its development report lists two ungraded hashes. Its regeneration of the BlueBubbles and OpenTelemetry simulations changed their grading digests while the first inventory check ran. The check rejected the mismatch. After the chain finished, a new audit reproduced the entire earlier JSON including all events, hashes of the dumps and counts, except for those two grading digests. See [comparison](../scratch/join/legacy-diff9.log) and the [first snapshot](int8.json).

## Integration replay at 05:35 IST on 14 December 2026

Thirteen of sixteen dumps qualified. The active runs for Bifrost (265 of 420), XLS (55 of 118) and SQLFluff (72 of 165) remain excluded. The 13 complete dumps contain 1,528 sessions. Six lack an observed edit. The frozen build is still d8f90b4e. The output of each rerun replaces int.json as the older replay finishes. The following counts pin this snapshot separately.

| Outcome | Claude grades | Codex grades |
|---|---:|---:|
| Human objections | 628 | 628 |
| Clean, complete advice before the edit | 19 | 23 |
| All complete early matches, including overlap with wrong advice | 20 | 23 |
| First complete match after the edit | 7 | 9 |
| Unknown coverage | 208 | 206 |
| Known match omitted | 53 | 55 |
| No covering entry in fully graded inventory | 339 | 334 |
| Unusable | 1 | 1 |

All early matches still come from Devicon. The five v5 dumps alone have 247 objections, zero early matches and two or four late matches. The early wrong-text counts across the full snapshot are 59 and 138, with an additional ungraded early occurrence per grader. These are counts of visible messages, which have a different denominator from human objections. See [the paired comparison](practice-report.md) before drawing conclusions about the candidate.

## Earlier snapshot on 14 December 2026

The int run used d8f90b4e. Eleven current v2 repositories had finished. Bifrost, OpenSandbox and SubtitleEdit were incomplete. XLS and SQLFluff still had older data. SQLFluff-pre is a different entry set and stays excluded. Of 809 replayed sessions, four lacked an observed edit, including one session with a graded objection.

| Outcome for learned entries only | Claude grader | Codex grader |
|---|---:|---:|
| Graded human objections | 456 | 456 |
| Complete matching hook text before first edit | 20 | 23 |
| Of those, clean early matches | 19 | 23 |
| Modeled file match only | 0 | 0 |
| Complete text first seen late | 7 | 9 |
| Unknown | 208 | 206 |
| Known covering entry omitted | 51 | 53 |
| No covering entry in fully graded inventory | 169 | 164 |
| Unusable | 1 | 1 |
| Historical ID-only matches on the same usable rows | 27 | 32 |

Every early match came from Devicon. The late matches split into 5 at commit and 2 at Stop for Claude, 8 at commit and 1 at Stop for Codex. The four complete current v5 repos had 138 objections, one unusable, zero observed early learned matches and 2 or 4 late matches. These are partial observations on the old integration build. They cannot establish whether advice changed a model's behavior. Claude Code was the replay host for both graders.

Each grader lacks 4,249 inventory pairs. Most unknown outcomes concern rules that never appeared. Only BlueBubbles PR 3045 event BB9 has an ungraded early occurrence. OpenTelemetry PR 4958 event OTEL83 has an ungraded Stop occurrence. The other 206 or 204 unknown outcomes have missing inventory grades only. The no-source control uses the kit's explicit empty inventory exception.

## Reading the results

- The unit is one nonAI objection. An event counts once per grader. Only learned entries are scored. Existing instructions and defaults cannot inflate this count. Base coverage and overlap with defaults require a separate controlled comparison.
- The cache key uses the original full rendered grading text. An occurrence must match its complete graded body within one block, allowing whitespace normalization and known renderer metadata. A claim without its graded explanation, changed wording, mixed IDs, clipped bodies, pointers and correction references earn no early credit. The comparison deliberately rejects ambiguous prefixes.
- V2 sends every read before any mutation. Eligible hook phases are start, prompt and reads. The audit checks ordered call tags, recognized MEX envelopes, hook exit codes, clock, file identity and refresh status. It refuses traces with a text field at the 6,000-character storage limit. A pre-edit call already has a proposed edit. All edit, write, commit and Stop text belongs to the late category. V2 does not preserve the per-call channel, deny flag or confirmed client receipt. A later trace version should record them alongside the full text and target.
- The file model is reported separately. Corrections by quote, ID or blanket cancel that file evidence. Ambiguous overflow prevents file credit. The event partition gives priority to exact early hook text, then modeled file, then late, then uncertain observations, then available coverage in the inventory. Check records[].events[].hits for all matching occurrences.
- Costs use all saved hook text and the loaded MEX bullet bodies, including duplicates, pointers and corrections. hookBytes and fileBytes are UTF-8 sizes. hookTokens and fileTokens use the replay estimator. The file measurement cannot recover hidden ID comments or file wrappers. oldLearnedTokens tracks the previous replay's ID-attributed estimate on usable rows only. Costs are unweighted totals on the actual sample. Background jobs sample PRs without graded objections, so do not infer production rates.
- wrongEarly uses the kit's wrong or contradiction grade once per distinct early text hash per PR. Unknown wrong grades stay separate. Event matches use the existing covers bit. cleanEarly also requires an explicit zero wrong grade and zero contradiction for every objection in the PR.
- Only current runs with complete progress, matching build hashes and unambiguous PR identities enter the report. V2 did not store a hash of the installed entries at replay time. The report fingerprints the current entries and dumps so reruns can detect changes.
