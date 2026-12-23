# First-read proposal pilot results

Two generators each produced three proposals per task in three tasks. Each grader considered six masked panels, covering all 18 proposals. Every response and grade parsed successfully. Five grades used a single code fence. See [protocol](PROTOCOL.md), [scoring output](results.json) and [pre-cutoff evidence](PRIOR.md).

| Generator | Input | Addressed | Repeated | Unresolved | Split | Harm agreed | Harm split |
|---|---|---:|---:|---:|---:|---:|---:|
| Claude | Defaults | 0 | 3 | 2 | 0 | 1 | 0 |
| Claude | Learned | 1 | 1 | 3 | 0 | 0 | 1 |
| Claude | Trail lines | 0 | 1 | 3 | 1 | 0 | 1 |
| Codex | Defaults | 2 | 1 | 2 | 0 | 0 | 0 |
| Codex | Learned | 2 | 1 | 2 | 0 | 0 | 1 |
| Codex | Trail lines | 2 | 1 | 2 | 0 | 0 | 1 |

The first four counts partition five historical criteria per row. The last two count proposals out of three. Both graders judged all proposals substantive. A split means the two graders disagreed. Unresolved cases receive no credit.

## Findings

The only gain over defaults was Claude on OpenSandbox's per-sandbox wake policy. The learned line asked for pseudocode. It gave no advice about wake compatibility. Ordinary variation could account for this gain. The graders split on the same criterion for Claude with Trail lines. There was no unanimous gain over Trail and no gain or loss on Codex.

Codex addressed both OpenSandbox concerns under all three conditions. All six InsForge proposals restricted the change to the English page, and all left credential guidance unresolved. OTel's reminder depended on retaining a deprecated compatibility branch. The proposals left that criterion unresolved. The scoring policy deliberately avoids giving credit for omitting a branch.

Both graders flagged Claude's default wake proposal for changing manual pause behavior and risking retries of forwarded operations. Only the Codex grader flagged four other risks. It identified a hidden link tab stop in Codex's learned InsForge proposal, test cleanup after assertions in Claude's learned OTel proposal, and potential quiet-stream timeouts in both OpenSandbox proposals with Trail lines. These remain disagreements.

The InsForge file snapshot omitted a prior Spanish file read, which could have alerted the models to translations. The OTel prompt provided no evidence about minimum supported versions. These design limits matter when interpreting the two tasks. None of the six learned lines directly stated the five historical review concerns. This pilot measures responses to delivered material on a tiny selected sample and provides no basis for ranking products.

## Verification

The receipt tests check hashes, distinct response and grade contents, treatment masking, panel membership and all 60 criterion labels against their original files. They cannot verify provider-side session independence, which requires the operator's invocation logs. The public InsForge source mentions both coding tools. That shared file was unchanged and was excluded from the family-name test. The rubric was prepared without reading proposal contents. The first proposal reached disk before the grading script was finalized, so the pilot was not preregistered.

Run `node --test audit/behavior/test.mjs audit/behavior/receipts.test.mjs` from the da2 directory. The receipt tests apply to this exact archived collection.
