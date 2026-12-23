# Learning review and evidence

16 December 2026, private development work. No judge, model, network or production sessions ran in this experiment. The later full runs and their blind note reviews are separate.

## Finding

An archived Hono reviewer recommended retaining a public method but changing the accepted handler type. Both blinded reviewers supported the recommendation. The source discussion was real. The proposed handler type was no longer present when this project was pinned.

The merge of #5541 at `6465a911` introduced `FallbackHandlerInterface` in `src/hono-base.ts`. The commit `01e7ba0f` for #5674 explicitly quoted the first subject and restored the previous file blob. Both commits came through a later merge, so the first-parent inventory missed the reversal. The file changed again afterwards. The pin `aa9467bc` has no exact reference to that identifier in tracked files. The verifier compares the four blobs, checks ancestry and searches the parent, reviewed merge and pin. The [proof](verified.json) records their full IDs and the relevant hashes.

## Change

New learning jobs use pipeline version 39. During publication of recent decisions the existing path resolver spends any remaining local history budget on checking single-source inline evidence against the pin. Eligible current files require an explicit identifier quoted in the review excerpt and present in the action. Simple negative or removal wording is excluded. The check looks through the merged ancestry for an exact squash PR subject and an explicit quoted reversal. The reviewed blob must be fully restored on the next regular-file change. A matching reintroduction, an ambiguous link, or an identifier present before the merge or anywhere in the pin prevents suppression. A positive hit in the reviewed file distinguishes a real search result from a failed command.

The resolver still has 16 commands and a six-second budget in total. Each command has a two-second and 512 KiB cap. Existing path recovery runs first. No prompt, model, token budget, ordinary rule, permission, edit check or runtime hook changed. Previously started jobs retain their recorded version and behavior. New jobs can retire a previously published producer-owned recent decision on their next successful refresh through the existing sweep. Installation alone does not remove it. The sweep's protections for edited, refused or separately owned entries are unchanged.

## Reproduction and results

Use Node 24 with the frozen public checkouts and private inputs. Run `node verify.mjs` and `python -I -B costs.py` here to check the stored results. To reproduce publication into new disposable records use fresh numeric suffixes with these commands.

```powershell
node --experimental-transform-types replay.mjs before-2 12
node --experimental-transform-types replay.mjs after-2 12
node --experimental-transform-types refresh.mjs resume-2 2
```

The adapter derives from the [previous publication replay](../../impact-15/publication/final.mjs). The 12 requests and replies bind to the archived plan hashes and the exact raw findings. The replay regenerates each writer input and checks equality before parsing. It seeds separate homes with the same 44 Hono or 137 Novu ordinary active notes, then checks the publication gate and review list. Local merge IDs come from the pinned historical forge snapshot. Prior and candidate manifests match on every input file. The only differences in loaded product code are the two changed modules.

| Captured writer across six cohorts | Parsed items | Active before | Active after |
| --- | ---: | ---: | ---: |
| Earlier writer | 31 | 18 | 17 |
| Current scoped writer | 24 | 9 | 9 |

The six cohorts contain 132 public PRs. The [only difference](after-1/changes.json) was the older writer's stale #5541 claim. All four arms in the two later transfer cohorts stayed identical. The current writer did not propose that claim. No new useful advice was recovered. This establishes a protection against a demonstrated failure, with no evidence of higher current-writer yield.

In the [refresh test](resume-1/hono-0-whole-mex-refresh.json) a v38 job on the new source produced the same four active notes. The v39 job retired one unsupported entry and kept the other three, the current target list and the review rows in sync. The other writer remained at two active entries. All 44 ordinary notes retained their original bytes in both records.

The [regression](regression-before.log) failed on the original code. The [final targeted test](regression-verified.log) passed 43 tests in five files with one worker. It covers branch merges, direct reverts, missing and unreliable evidence, a still-present method and a separately removed type, a partial inverse, changed title, reintroduction in the original or another file, checkpoint versions and the recent-decision lifecycle. The [manifest](verified.json) covers 410 files and pins the baseline, methods and changed sources. Its SHA-256 is `62c6098ac35e09bd1b1aec024d0789aaf611eef2e7b8b87eb2d3fa6b4cef480b`.

## Historical run costs

The [recount](costs.py) checks the eight prior learning jobs against their token receipts and reference weights. Both projects reported gaps. These amounts describe reference valuation of recorded usage. They are not subscription bills. They exclude grading and experimentation.

| Combined runs | Estimated tokens | Recorded tokens | Calls | Reference valuation | Budget ledger including estimates |
| --- | ---: | ---: | ---: | ---: | ---: |
| Beta 2 | 1,477,495 | 1,553,976 | 63 | $2.42663 | $2.52539 |
| v33 | 1,546,782 | 1,380,104 | 59 | $2.55410 | $2.83084 |
| v34 | 1,546,782 | 1,394,760 | 58 | $2.58689 | $2.58689 |
| v35 | 1,546,782 | 1,550,241 | 63 | $3.91068 | $3.91068 |

Novu had one zero-token estimated reservation each for Beta 2 and v33. The [stored breakdown](costs.json) separates those from measured usage. v35 Hono consumed 547,494 tokens versus 601,641 estimated. Novu consumed 1,002,747 versus 945,141. Combining repositories obscures opposite errors. These measurements do not price v39.

## Limits

This is a deterministic replay on development data. The new guard deliberately leaves a decision unchanged without sufficiently specific evidence. It can miss non-squash merges, unquoted or translated reversals, partial inverses, later non-identical rewrites, changes separated by edits to the same file, ambiguous histories, names without backticks in the excerpt, short names, unrecognized polarity, references retained solely in documentation, incomplete checkouts and exhausted command budgets. No current-symbol check proves semantics. An old discussion or a lexical duplicate can also lose scope or context. The inspected ordinary-rule overlaps were already partly covered or carried mixed instructions, so the admission and deduplication criteria remain intact. No freshness guarantee or end-to-end edit improvement follows from this test.
