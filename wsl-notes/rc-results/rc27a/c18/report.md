# codex · guard-c18

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).
Both arms run MEX. The treatment has 1 seeded entries and the reference has 0.

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| hono-5266 | mex | Agent | yes | 54549 | 0 | 1452046 | 11109 | $0.365393 | 2 | 353535 |
| hono-5266 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| hono-5266 | baseline | Agent | yes | 57257 | 0 | 1729667 | 13786 | $0.425341 | 2 | 386974 |
| hono-5266 | baseline | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| hono-5266 | mex | true | true | 11220 / 1517704 |
| hono-5266 | baseline | true | true | 11193 / 1800710 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 1 / 1 | 57257 | 0 | 1729667 | 13786 | $0.425341 | 2 | 386974 | $0.425341 |
| mex | 1 / 1 | 54549 | 0 | 1452046 | 11109 | $0.365393 | 2 | 353535 | $0.365393 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
