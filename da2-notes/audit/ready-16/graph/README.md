# Hono overlay read investigation

The historical off-deadline diagnostic took 5,568.257 seconds. Its 47 warm edit timers account for 162.8 seconds. The stock deadline remains 2,700 seconds. The original summary has no per-query timings.

## Bounded Windows profiles

Each instrumented process read the same old dist replay, ran the first Hono transition on a new isolated checkout, and compared the unchanged cold reference with refresh and warm publications. Every run executed all the first step's raw digests, point probes, searches and public-projection comparisons. Each reported zero differences and matched the same full reference answer SHA-256. The profile scripts deliberately stop after one step and cannot produce passing gate evidence. No timing setting or gate changed.

| Diagnostic | Total with initialization | Two sets of 24 points | Both full overlay answer calls |
| --- | ---: | ---: | ---: |
| before | 97.16 s | 47.87 s | 64.56 s |
| plans, private statement cache | 75.69 s | 26.80 s | 42.29 s |
| tables, private dictionary prototype | 53.31 s | 3.92 s | 19.94 s |

The incoming-edge plan in the same SQLite connection dropped from 15,157 to 1,354 plan rows and 945 to 68 UNION ALL branches. The six vocabulary tables contained 2–26 rows each. The diagnostic logs record actual script and binary hashes. They reflect Node 24.11.0 and SQLite 3.50.4 on this machine. Times are individual samples. A 47-step run under the official limit remains separate.

## Production choice

Use the dictionary plan in src/graph/db/v5.ts, with a bounded size check in the final source. The prototype always selected the optimized path for the six dictionaries, all of which passed the final size cutoff in this sample. No runner cache or worker concurrency was applied. The per-statement MATERIALIZED CTE keeps the same UNION ALL and re-reads both sides, with no persistent copies, query rewriting in the benchmark or change to the published database. This syntax already appears in v5.ts. It is compatible with the module's existing STRICT-table requirement and supported Node floor. The reader already checks code lengths against 128 bytes when validating graph invariants. Source-derived unresolved_names always keep their old direct reads. A 257th combined row also keeps the original query on any other dictionary. The probe does not count an entire large table.

The active v41 Hono product manifest omitted v5.ts from all 266 loaded files before editing. The new regression reported 31 UNION ALL operations on a five-code join against the original source (red.log). Afterward 16/16 tests passed in v5-overlay-joins, v5-coverage-json, storage-v5 and overlay-plans (first.log), using the real pinned Rust engine, private temp homes and one worker. This included native incremental versus fresh graph reads, fallback handling and query-only preservation. No full replay, benchmark threshold change or release claim here.

## Rechecking the gate

Rebuild the Node distribution and bundle scripts/graph-engine-bench/refresh-replay.ts as dist/graph-refresh-replay.mjs with the exact esbuild flags in .github/workflows/gates.yml. From join set MEX_GATE_CACHE to the verified night-16/gate-cache, MEX_GRAPH_ENGINE to the release mex-graph executable and MEX_HOOK_BINARY to the frozen hook. Run the stock adapter, leaving its child timeout intact.

```powershell
node --input-type=module -e "import {overlayGate} from './scripts/gates/graph.mjs';const t=Date.now(),r=await overlayGate({root:process.cwd()});console.log(JSON.stringify({r,elapsed:(Date.now()-t)/1000}));if(r.status!=='pass')process.exitCode=1"
```
