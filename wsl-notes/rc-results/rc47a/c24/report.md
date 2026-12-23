# claude · guard-c24

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).
Both arms run MEX. The treatment has 1 seeded entries and the reference has 0.

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| hono-5236 | baseline | Agent | yes | 30 | 47565 | 557904 | 11235 | to confirm | 2 | 268508 |
| hono-5236 | baseline | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| hono-5236 | mex | Agent | yes | 18 | 35966 | 258497 | 6833 | to confirm | 2 | 182130 |
| hono-5236 | mex | MEX AI | | 4 | 6388 | 0 | 1751 | $0.001674 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| hono-5236 | baseline | true | true | 4062 / 616734 |
| hono-5236 | mex | true | true | 1970 / 301314 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 1 / 1 | 30 | 47565 | 557904 | 11235 | to confirm | 2 | 268508 | to confirm |
| mex | 1 / 1 | 22 | 42354 | 258497 | 8584 | to confirm | 2 | 182130 | to confirm |

List prices to confirm for claude-sonnet-5-6.

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
