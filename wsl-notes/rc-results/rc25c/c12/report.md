# codex · guard-c12

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).
Both arms run MEX. The treatment has 1 seeded entries and the reference has 0.

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| hono-5189 | mex | Agent | yes | 49035 | 0 | 1960025 | 6588 | $0.359952 | 2 | 302010 |
| hono-5189 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| hono-5189 | baseline | Agent | yes | 47030 | 0 | 1443296 | 8100 | $0.319390 | 2 | 329551 |
| hono-5189 | baseline | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| hono-5189 | mex | true | true | 9936 / 2015648 |
| hono-5189 | baseline | true | true | 7344 / 1498426 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 1 / 1 | 47030 | 0 | 1443296 | 8100 | $0.319390 | 2 | 329551 | $0.319390 |
| mex | 1 / 1 | 49035 | 0 | 1960025 | 6588 | $0.359952 | 2 | 302010 | $0.359952 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
