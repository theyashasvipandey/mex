# codex · guard-c11

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).
Both arms run MEX. The treatment has 1 seeded entries and the reference has 0.

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| hono-5189 | baseline | Agent | yes | 45206 | 0 | 1889180 | 6523 | $0.344560 | 2 | 346028 |
| hono-5189 | baseline | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| hono-5189 | mex | Agent | yes | 42785 | 0 | 1583795 | 4761 | $0.291560 | 2 | 240852 |
| hono-5189 | mex | MEX AI | | 22763 | 0 | 0 | 544 | $0.002548 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| hono-5189 | baseline | true | true | 9720 / 1940909 |
| hono-5189 | mex | true | true | 5852 / 1631341 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 1 / 1 | 45206 | 0 | 1889180 | 6523 | $0.344560 | 2 | 346028 | $0.344560 |
| mex | 1 / 1 | 65548 | 0 | 1583795 | 5305 | $0.294108 | 2 | 240852 | $0.294108 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
