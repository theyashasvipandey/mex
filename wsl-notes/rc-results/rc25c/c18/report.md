# codex · guard-c18

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).
Both arms run MEX. The treatment has 1 seeded entries and the reference has 0.

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| hono-5266 | mex | Agent | yes | 59886 | 0 | 2703441 | 14043 | $0.530546 | 2 | 452525 |
| hono-5266 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| hono-5266 | baseline | Agent | yes | 60620 | 0 | 2102708 | 12815 | $0.459661 | 2 | 401435 |
| hono-5266 | baseline | MEX AI | | 6850 | 0 | 15872 | 587 | $0.001137 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| hono-5266 | mex | true | true | 16072 / 2777370 |
| hono-5266 | baseline | true | true | 13489 / 2176143 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 1 / 1 | 67470 | 0 | 2118580 | 13402 | $0.460798 | 2 | 401435 | $0.460798 |
| mex | 1 / 1 | 59886 | 0 | 2703441 | 14043 | $0.530546 | 2 | 452525 | $0.530546 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
