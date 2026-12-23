# Conditional alternatives and compatibility

**Recommendation. Drop the wider lexical rule.** It would hold two disputed instructions and no jointly accepted instructions in the saved inventories. It also holds valid instructions in clean synthetic cases and misses another unambiguous alternative. This experiment supplies no estimate of precision on new repositories.

## Frozen design

The proposed route lives only in this directory. See [the design written before replay](PLAN.md), [the alternative](route.ts) and [the harness](evaluate.mjs). The route keeps v40 source ID, node, pull, link, hash, quote and merge checks. Scope can be one changed file or one matching glob below the repository root. Neither the instruction nor the cited change summary can contain an explicit conditional. The instruction must prohibit something, and the quotation cannot prohibit it outright. The following prose in the same heading must name a choice with if/when and else/otherwise or explicitly state support for both variants or backward compatibility. Shared words must also occur in the preceding explanation to avoid treating a branch qualifier as a general prohibition. A private copy of existing-knowledge.ts exports its existing phrases function for this comparison.

Only fresh ordinary unproven review lessons can change. The conditional option is absent for proven stops, process rules and weekly jobs. The old route remains available. No project names, subject-specific exceptions, length thresholds or updated judge prompts were used. No changes followed the observed outcomes.

## Replaying saved inventory

[Results](outcomes.json) compare the proposal to the pre-change route and the separately [frozen v40 route](../final/route.ts). The 173 screened entries all have one merged-description source reference, a single PR node and one saved observation quote. Each linked source hash and URL matches its archived candidate. 148 have an independently saved observation in the same run. For the other 25 the script reconstructs that record from the citation. Exclusions including proven rules are counted from the saved records. The full proof stage and model sampling are outside this comparison.

| Project | Arm | Saved | Active | Proven | Screened | Held by v40 | Held by alternative |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Hono | Beta 2 | 34 | 34 | 1 | 2 | 0 | 0 |
| Hono | v33 | 17 | 17 | 0 | 0 | 0 | 0 |
| Hono | v34 | 27 | 27 | 0 | 0 | 0 | 0 |
| Hono | v35 | 48 | 46 | 1 | 1 | 0 | 0 |
| Hono | v39 | 40 | 38 | 1 | 1 | 1 | 1 |
| Novu | Beta 2 | 56 | 56 | 2 | 8 | 0 | 0 |
| Novu | v33 | 32 | 30 | 0 | 5 | 0 | 0 |
| Novu | v34 | 39 | 39 | 0 | 10 | 0 | 0 |
| Novu | v35 | 142 | 141 | 0 | 73 | 0 | 0 |
| Novu | v39 | 123 | 114 | 1 | 73 | 0 | 1 |
| Total | | 558 | 542 | 6 | 173 | 1 | 2 |

Both affected rows were graded before this test. Neither earned either judge's joint support and actionability criterion. Neither has a proven trigger. The 171 other screened entries were unchanged. For the two held entries the routing result is identical except for the status and corresponding trial-label prefix.

| Entry | Active instruction | Codex | Claude | Result |
| --- | --- | --- | --- | --- |
| Hono v39 #5385 | In `src/request.ts`, do not convert one cached body representation into another. | Contradicted | Overreach | Both holds |
| Novu v39 #13021 | Never sign agent identifiers with the API key. | Overreach | Overreach | Additional hold |

The table shortens each instruction. The exact unmodified instructions, evidence, IDs and both graders' reasons are in [outcomes.json](outcomes.json). The first source gives two conditional data paths. The second describes two supported contexts with different signing rules. Their pinned implementations support that reading. See [the detailed check](v40.md).

## Controls and failures

49 of 55 synthetic expectations passed. All production variants passed, including a branch-specific prohibition, a different topic, a changed file mismatch and an explicit conditional. The synthetic stored anti-pattern remained proven, active and byte-for-byte equivalent in the proposal. Six mismatches remain in the preserved results.

- Controls 16 and 18. The alternative stops requiring a nearby subject ahead of the quote. It holds a distant reference and a case whose preceding subject differs. This change was foreseeable when removing the preceding window.
- Control 42. The source starts with the chosen quote. The alternative names another noun shared with the claim. The overlap test treats this noun as a branch detail and misses the explicit support for both forms.
- Control 52. A discontinued alternative still contains the words "support both". The proposal incorrectly holds a ban even though dual support has ended.
- Control 53. A logging choice appears after a relevant sentence in the same section. It is unrelated to the prohibited action, yet the proposal still holds the instruction.
- Control 54. The claim is limited to one mode. That limitation lacks a conditional conjunction, so the proposal incorrectly treats the claim as categorical.

The last three demonstrate why a section, shared nouns and a cue do not establish that an alternative qualifies a prohibited action. Adding language exceptions after seeing those examples would weaken the comparison. The next experiment, if separately authorized, should expose relevant source context to an existing semantic judgment and test it on independently selected cases.

## Reproducibility

The one local pass used `node --experimental-transform-types evaluate.mjs` in this directory. The harness loads the two pinned routes and private alternative, then uses the development checkout for unchanged helpers. It asserts equality if the saved output already exists. No model, host, live hook or external call was made. Exact input digests are in the results.

| File | SHA-256 |
| --- | --- |
| PLAN.md | e8de37a8bd3c06d00e07a3345bed7c430592d1e7bb19d5694c53bdf222bf797e |
| route.ts | 14ff500600044c370700a7062b9e3f721346a6b815319a6b498e32f0c9625ce4 |
| existing-knowledge.ts | b3293e905c0e4c7d166401d523f160362521cbedac1147e12a24a6e352a0975f |
| evaluate.mjs | 4551229ab4783fd8e741302097af08f952a60c7d41dd32313c3cff813d00896a |
| outcomes.json | 86828235ba5e68f9d29cfc7cfd803859fd14e8f151eaee4a1ad2e47eba365789 |
