# codex · guard-c20

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).
Both arms run MEX. The treatment has 1 seeded entries and the reference has 1.

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| hono-5236 | mex | Agent | yes | 43770 | 0 | 1598092 | 7414 | $0.321489 | 2 | 269925 |
| hono-5236 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| hono-5236 | baseline | Agent | yes | 64172 | 0 | 2182995 | 8999 | $0.436634 | 2 | 347904 |
| hono-5236 | baseline | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| hono-5236 | mex | true | true | 9072 / 1649276 |
| hono-5236 | baseline | true | true | 9720 / 2256166 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 1 / 1 | 64172 | 0 | 2182995 | 8999 | $0.436634 | 2 | 347904 | $0.436634 |
| mex | 1 / 1 | 43770 | 0 | 1598092 | 7414 | $0.321489 | 2 | 269925 | $0.321489 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
