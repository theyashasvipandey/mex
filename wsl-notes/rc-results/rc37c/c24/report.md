# claude · guard-c24

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).
Both arms run MEX. The treatment has 1 seeded entries and the reference has 0.

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| hono-5236 | baseline | Agent | yes | 16 | 29926 | 208597 | 6232 | $0.202916 | 2 | 65421 |
| hono-5236 | baseline | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| hono-5236 | mex | Agent | yes | 26 | 37465 | 380997 | 7271 | $0.260722 | 2 | 151774 |
| hono-5236 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| hono-5236 | baseline | true | true | 1728 / 244771 |
| hono-5236 | mex | true | true | 3337 / 425759 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 1 / 1 | 16 | 29926 | 208597 | 6232 | $0.202916 | 2 | 65421 | $0.202916 |
| mex | 1 / 1 | 26 | 37465 | 380997 | 7271 | $0.260722 | 2 | 151774 | $0.260722 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
