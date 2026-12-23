# codex · guard-c15

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).
Both arms run MEX. The treatment has 1 seeded entries and the reference has 0.

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| hono-5236 | baseline | Agent | yes | 56428 | 0 | 2107599 | 7820 | $0.401816 | 2 | 300461 |
| hono-5236 | baseline | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| hono-5236 | mex | Agent | yes | 65538 | 0 | 1871423 | 7413 | $0.392348 | 2 | 300944 |
| hono-5236 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| hono-5236 | baseline | true | true | 9720 / 2171847 |
| hono-5236 | mex | true | true | 9288 / 1944374 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 1 / 1 | 56428 | 0 | 2107599 | 7820 | $0.401816 | 2 | 300461 | $0.401816 |
| mex | 1 / 1 | 65538 | 0 | 1871423 | 7413 | $0.392348 | 2 | 300944 | $0.392348 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
