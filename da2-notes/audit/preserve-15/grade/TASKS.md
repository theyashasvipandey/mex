# Development task coverage

Use these commands in the private `preserve-15/grade` directory. They only cover Hono and Novu. No earlier collector or general evaluation harness is imported.

## Offline

```powershell
node tasks.mjs check
node tasks.mjs plan hono v35 reuse
node tasks.mjs score hono v35 reuse
node tasks.mjs plan novu v35 reuse
node tasks.mjs score novu v35 reuse
node tasks.mjs compare both v35 reuse
```

`check` requires only the existing archive. It verifies the 20 public development tasks against the prior anonymous packets and independently replays 41 receipts including the single malformed answer and its successful retry. The 1,070 distinct task and wording pairs map to 1,080 entries across the three saved libraries. The hybrid used the beta library, with different delivery. The previous counts are:

| Build | Same active note accepted by both for this task | Reached by saved ID |
| --- | ---: | ---: |
| Beta | 14/20 | 2/20 |
| Hybrid | 14/20 | 5/20 |
| Candidate | 8/20 | 1/20 |
| v34 | 9/20 | 2/20 |

A plan needs complete source grades from `grade.mjs` with the same project, tag and mode. Only notes that both source judges found supported and actionable qualify. Each judge sees one task, the file path, and a separately shuffled set of opaque IDs and saved first instructions. Each exact trimmed instruction appears once, including when it belongs to multiple records. Relevance judges receive no grades, evidence, identifiers for repositories or builds, stored scopes, or information about delivery. The instructions and task wording match the earlier assessment.

- `reuse` uses prior relevance votes only if the task, file and exact trimmed instruction match in that repository. The current entry must independently pass source grading. Any unseen first instructions are assessed as a new set. Report reuse counts because the list context can differ between assessments.
- `fresh` evaluates every distinct first instruction in this run.
- `pool` evaluates a new joint set from beta, candidate, v34 and the new run. It requires a matching pooled source regrade.

The frozen assignments and final `available-scores.json` are in `tasks-<tag>-<repo>-<mode>`. Before collection, the score command writes incomplete results separately with outstanding requests. Once complete, the delivery check reads `../delivery/<tag>/<repo>.json`, expecting ten tasks with matching `id`, `f`, `prompt` and a `refs` array containing the actual saved IDs shown. If missing, the script records that delivery is outstanding. Repeat the score command after delivery. The compare command checks both completed outputs and writes the joint summary.

## Authorized requests only

These two commands make live calls. Substitute `novu` for the second project. Each family has ten requests per project if there is any new advice to assess, otherwise zero. Use one process per family for each plan.

```powershell
node tasks.mjs run hono v35 reuse claude --authorize
node tasks.mjs run hono v35 reuse codex --authorize
```

Each response must assign each note exactly once as either a hit with a written reason or a miss. Existing valid receipts are reused. A malformed response stays on disk. A later authorized invocation can retry the same payload with a fresh job ID, up to three further attempts for malformed responses. A transport failure stops the run and preserves its partial record.

## Interpretation

The primary count records tasks where both judges independently select the same active entry. Each judge's count, the union, and inclusion of proposals are also reported. A reached ID is an intersection with what the hook showed on that task. It does not assess the exact rendered reminder. This check measures potential coverage on familiar development tasks. It does not establish the usefulness of an edit, generalization, or release readiness.