# codex · guard-c25

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).
Both arms run MEX. The treatment has 1 seeded entries and the reference has 0.

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| hono-5236 | mex | Agent | yes | 53323 | 0 | 2494512 | 7276 | $0.428857 | 2 | 315579 |
| hono-5236 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| hono-5236 | baseline | Agent | yes | 44674 | 0 | 1709695 | 6223 | $0.322547 | 2 | 268481 |
| hono-5236 | baseline | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| hono-5236 | mex | true | true | 11232 / 2555111 |
| hono-5236 | baseline | true | true | 9504 / 1760592 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 1 / 1 | 44674 | 0 | 1709695 | 6223 | $0.322547 | 2 | 268481 | $0.322547 |
| mex | 1 / 1 | 53323 | 0 | 2494512 | 7276 | $0.428857 | 2 | 315579 | $0.428857 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
