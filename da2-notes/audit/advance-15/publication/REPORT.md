# Recent decisions through publication

Private offline check on 15 December 2026. The proposed narrow prompt produced fewer active recent decisions in both replays. This comparison measures publication eligibility. It does not score correctness, usefulness or delivery.

## Results

| Stage | Existing prompt, whole-mex | Proposed prompt, whole-narrow |
| --- | ---: | ---: |
| Parsed with complete instructions | 31 | 24 |
| Routed to process writer | 2 | 1 |
| Eligible for recent decision path | 29 | 23 |
| No matching pinned scope | 1 | 3 |
| Passed scope and name checks | 28 | 20 |
| Withheld by command sanitizer | 1 | 1 |
| Active in an empty personal record | 27 | 19 |
| Already covered by a v35 ordinary rule | 8 | 9 |
| Additional active decisions with ordinary rules present | 19 | 10 |

Each cell below lists zero-based indices in the matching `complete-actions.json` row's `got` array. Each cohort is separate. A dash means none.

| Cohort | Existing, empty | Proposed, empty | Existing, prior rules | Proposed, prior rules |
| --- | --- | --- | --- | --- |
| Hono 0 | 0,2,3,4,5 | 0,1 | 0,2,4,5 | 0 |
| Hono 1 | – | 1 | – | 1 |
| Hono 2 | 0,1,2,3 | 0,1 | 0,1,3 | 0,1 |
| Novu 0 | 0,1,2,3,4,5,6 | 0,1,2,3,4 | 0,2,3,4,5,6 | 1,2,4 |
| Novu 1 | 0,1,2 | 0,1 | 2 | – |
| Novu 2 | 0,1,2,3,4,5,6,7 | 0,1,2,3,4,5,6 | 1,2,4,6,7 | 0,2,6 |

## Losses

- The process writer owns Hono 1 existing [1], Novu 1 existing [3] and Novu 1 proposed [2]. No new model work ran to evaluate those instructions.
- Hono 0 existing [1] and proposed [2] used the TypeScript span `declare module 'hono'`. The gate replaced that span with an unverified-command placeholder in both the body and one-line claim. Its refusal to publish sanitized model prose caused both drops.
- Neither Hono 1 [0] found `src/client/utils_fetchRP.ts`. Hono 0 proposed [3] lacked `src/adapter/netlify/conninfo.ts`. Novu 2 proposed [7] lacked `apps/api/src/app/internal/guards/internal-callback.guard.ts`. Git confirms all three exact paths are absent. The pinned Hono tree has a differently located Netlify adapter and parseResponse references under src/client. No source path was substituted.
- Initial file selection retained only a subset of cited paths for existing Hono 2 [3], Novu 0 [0], Novu 2 [2,3] and proposed Novu 2 [2]. The remaining file scopes had witnesses in the staged index. See `paired.json` for exact omissions. No additional scopes were removed at the index step.
- No entry failed repository-name or unknown-name checks. No external repository-name resolution was requested. No pinned-tree duplicate or gap was reported.

## Method and limits

The two immutable input sets use the same complete-instruction parser. The script matched the archived parsed results before checking existing repository instructions. It loaded the local version 37 pipeline and exposed its original private publishRecent routine in memory. Read-only trace calls captured scope filtering and the sanitizer result. The real publication routines ran against private isolated personal records with native check evaluation, stored notes and review rows verified. Original product files stayed untouched.

Each arm used a new record, with network, delivery and model activity disabled. The seeded replay imported only verified active ordinary entries accepted in the earlier v35 early and full windows (44 Hono and 137 Novu). Each original file was byte-identical after publication. Ordinary rules precede recent publication in the real pipeline. This seeded replay estimates overlap with a fixed ordinary inventory. It does not regenerate that inventory after process decisions, import trial settings or simulate existing personal refusals. All cohorts were run independently.

Pinned Hono revision aa9467bcdbb4fc82e2b94c12d6d7cf2692c432d6 and Novu revision 4d06a8910cad65b0bcdabc197da9d216fafc25b8 came from the existing public development snapshots. The source and origin identities were preserved. Both runs used the same loaded source hashes and native executable digest. No grades were consumed or changed.

The comparison file `paired.json` is keyed by repo, cohort, arm and index. Fields `empty` and `withPrior` mark outcomes, including `active`. `audit-2/results.json` and `audit-3/results.json` contain the individual records and the corresponding manifests contain hashes. `audit-1` was a single-cohort smoke check excluded from comparisons. Run `node paired.mjs` here to validate both ledgers without invoking publication again.