# Development-only scope review comparison

This adapter reads the immutable XLS and OpenSandbox preparations from ../additional and writes only in this directory. These were historical public GitHub development archives. Their coverage and chronological limitations remain as recorded there. This experiment does not constitute a fresh evaluation, a release gate or a later-review holdout.

The archived input manifest SHA-256 is ade758cb358f3b3ffe2959dfe53feae13679504448ab9f43d8385a01f53c612b. Every run rechecks the input digests for source, group coordinates, candidate order and code fill, the public repository and time bounds. The worker uses a separate pinned checkout, no Git fetch, an isolated record, a controlled clock and rc7.exe with SHA-256 0a0e1a579534d18df6076b6108b9a92066acc55505fc4969a37737eee0d33ae3.

## Proposed research quotes

The old forecast and ceiling remain frozen. The private adapter creates a new plan with scopeReview enabled. It mirrors projectedRules from harvest/estimate.ts, using candidate counts without documents, dividing by five for observations and then by three for norms, rounding up each time. The additional forecast is 600 tokens per projected norm. The extra ceiling is quoteCeiling on that forecast. The numbers are estimates for the experiment and give no authority to spend. The experiment uses the original measured census with its reading gaps.

| Project | Non-doc inputs | Projected norms | Old estimate | Extra forecast | New estimate | Old ceiling | Extra ceiling | New ceiling |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| xls | 672 | 45 | 479,644 | 27,000 | 506,644 | 782,128 | 40,500 | 822,628 |
| opensandbox | 615 | 41 | 462,292 | 24,600 | 486,892 | 771,783 | 36,900 | 808,683 |
| Total | 1,287 | 86 | 941,936 | 51,600 | 993,536 | 1,553,911 | 77,400 | 1,631,311 |

The base quote covers all existing stages. The increment is part of the overall job budget. There is no separate entitlement to use all of it. Model calls use the production queue, consent reservation and pricing. Grading requires separate permission. All live work is owner-run.

## Offline sequence after source freeze

Run from this folder. Repeat with opensandbox instead of xls. The quote command reads the inputs without importing product code. The check command creates an isolated new record and verifies the first zero-call batch and loaded source hashes. It stops before triage. To protect receipts it only creates a new check directory. The grading check exercises assignment and source lookup on an artificial card.

    python -B run42.py quote xls
    python -B run42.py check xls
    node grade.mjs check xls

## Owner-only commands after approval

Use one learning job at a time. If a job pauses, first inspect the reason and then use resume in place of run for the same project. Do not reuse a stale source snapshot after product changes. The panel plan is local and shows its size. Only the two run commands for grading call judges.

    python -B run42.py run xls --authorize
    node grade.mjs plan xls
    node grade.mjs run xls codex --authorize
    node grade.mjs run xls claude --authorize
    node grade.mjs score xls

The adapter carries forward the same blind rubric for each distinct card. Scores come from fresh receipts. No baseline ratings are inherited. Keep absolute yield and active-note precision separate and include missing evidence, gaps and added cost. These receipts do not isolate model variance. An independent review exercised here is only one part of the difference from an earlier build.
