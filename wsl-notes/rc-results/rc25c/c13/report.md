# codex · guard-c13

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).
Both arms run MEX. The treatment has 1 seeded entries and the reference has 0.

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| hono-5189 | baseline | Agent | yes | 39193 | 0 | 741037 | 5603 | $0.208520 | 2 | 166561 |
| hono-5189 | baseline | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| hono-5189 | mex | Agent | yes | 43451 | 0 | 1319824 | 8000 | $0.298884 | 2 | 282737 |
| hono-5189 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| hono-5189 | baseline | true | true | 4536 / 785833 |
| hono-5189 | mex | true | true | 7128 / 1371275 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 1 / 1 | 39193 | 0 | 741037 | 5603 | $0.208520 | 2 | 166561 | $0.208520 |
| mex | 1 / 1 | 43451 | 0 | 1319824 | 8000 | $0.298884 | 2 | 282737 | $0.298884 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
