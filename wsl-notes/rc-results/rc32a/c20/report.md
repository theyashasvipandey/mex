# codex · guard-c20

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).
Both arms run MEX. The treatment has 1 seeded entries and the reference has 1.

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| hono-5236 | mex | Agent | yes | 48353 | 0 | 1764030 | 6986 | $0.342969 | 2 | 329248 |
| hono-5236 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| hono-5236 | baseline | Agent | yes | 47041 | 0 | 2939254 | 8907 | $0.477077 | 2 | 348505 |
| hono-5236 | baseline | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| hono-5236 | mex | true | true | 11368 / 1819369 |
| hono-5236 | baseline | true | true | 18712 / 2995202 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 1 / 1 | 47041 | 0 | 2939254 | 8907 | $0.477077 | 2 | 348505 | $0.477077 |
| mex | 1 / 1 | 48353 | 0 | 1764030 | 6986 | $0.342969 | 2 | 329248 | $0.342969 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
