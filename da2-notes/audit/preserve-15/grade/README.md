# Hono and Novu development grading

Run commands here in the private grade directory. Only these public repositories, the pinned source snapshots and the isolated measurement folders are used. No historical script runs and the checker never imports a historical collector.

## Offline

```powershell
node grade.mjs check hono
node grade.mjs check novu
node grade.mjs plan hono v35 reuse
node grade.mjs score hono v35 reuse
```

Replace `hono` with `novu` to score the second project. The tag matches the output folder in `../measure`. A completed measurement supplies `results.json` and the byte-identical screened material. Novu's original PR 13755 excerpt uses the pinned body in the earlier public source snapshot.

Both check commands reconstruct the earlier evidence cards and verify them against receipts from both judges. The reference has 78 Hono entries on 75 unique cards, with 36 passing entries, and 127 Novu entries on 126 unique cards, with 72 passing entries. The judge rubric, source snapshots and reference scores are pinned by hash.

The last argument selects the comparison.

- `reuse` applies the common December 15 scores only to byte-identical cards after removal of the random key. It schedules only unknown cards. The aggregate then mixes historical and new judgments, so report the number reused.
- `fresh` schedules all distinct cards from the new run alone.
- `pool` schedules the reference, candidate, v34 and the new run together for both judges. Only this option provides a new common regrade.

Each plan shuffles the anonymous cards separately for each judge. The keys carry no build or source IDs. Judges receive the existing rubric and the anonymous evidence cards. They receive no prior grades or workspace access. All builds include pending proposals as well as active rules. A pass requires both judges to return supported and actionable. Scores count entries, which can describe the same underlying decision.

Planning writes the frozen manifest under `<tag>-<repo>-<mode>`. It binds the scripts, assignments and card-to-entry mapping. Repeating the plan checks the original inputs. The offline score command works before or after collection. With missing replies it writes a separate partial file and reports the number of notes still ungraded. Treat this count as pending. The completed result files are `<repo>-scores.json` and `summary.json` in the same directory. The summary separates ordinary PR notes, documentation and recent decisions.

## New judgment requests

Only run after authorization for the actual development expenditure. One invocation handles one family on one project. These commands make model calls.

```powershell
node grade.mjs run hono v35 reuse claude --authorize
node grade.mjs run hono v35 reuse codex --authorize
node grade.mjs score hono v35 reuse
```

The two judge families can run separately. Use one process per family for each frozen plan. The runner receives a fixed request and works in an empty directory with tools disabled. It reuses completed receipts and stops on malformed replies or incomplete transport. Keep invalid replies for inspection. A transport failure with no usable response leaves an incomplete record in its own attempt directory. Repeating the same authorized command retries only unfinished requests.