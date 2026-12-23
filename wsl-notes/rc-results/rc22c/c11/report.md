# codex · guard-c11

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).
Both arms run MEX. The treatment has 1 seeded entries and the reference has 0.

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| hono-5189 | baseline | Agent | yes | 38490 | 0 | 827197 | 6494 | $0.224640 | 2 | 228200 |
| hono-5189 | baseline | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| hono-5189 | mex | Agent | yes | 52185 | 0 | 1310766 | 6036 | $0.295807 | 2 | 214464 |
| hono-5189 | mex | MEX AI | | 22766 | 0 | 0 | 609 | $0.002581 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| hono-5189 | baseline | true | true | 5184 / 872181 |
| hono-5189 | mex | true | true | 5215 / 1368987 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 1 / 1 | 38490 | 0 | 827197 | 6494 | $0.224640 | 2 | 228200 | $0.224640 |
| mex | 1 / 1 | 74951 | 0 | 1310766 | 6645 | $0.298388 | 2 | 214464 | $0.298388 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
