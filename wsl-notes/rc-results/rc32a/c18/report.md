# codex · guard-c18

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).
Both arms run MEX. The treatment has 1 seeded entries and the reference has 0.

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| hono-5266 | mex | Agent | yes | 53796 | 0 | 1890377 | 11833 | $0.414960 | 2 | 409942 |
| hono-5266 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| hono-5266 | baseline | Agent | yes | 64755 | 0 | 2528475 | 14054 | $0.522898 | 2 | 437949 |
| hono-5266 | baseline | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| hono-5266 | mex | true | true | 14520 / 1956006 |
| hono-5266 | baseline | true | true | 14909 / 2607284 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 1 / 1 | 64755 | 0 | 2528475 | 14054 | $0.522898 | 2 | 437949 | $0.522898 |
| mex | 1 / 1 | 53796 | 0 | 1890377 | 11833 | $0.414960 | 2 | 409942 | $0.414960 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
