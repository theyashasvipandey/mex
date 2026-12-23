# codex · guard-c15

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).
Both arms run MEX. The treatment has 1 seeded entries and the reference has 0.

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| hono-5236 | baseline | Agent | yes | 51453 | 0 | 2294492 | 8451 | $0.416865 | 2 | 375874 |
| hono-5236 | baseline | MEX AI | | 3330 | 0 | 7936 | 386 | $0.000605 | | |
| hono-5236 | mex | Agent | yes | 46795 | 0 | 1765870 | 6541 | $0.335587 | 2 | 317772 |
| hono-5236 | mex | MEX AI | | 6942 | 0 | 15872 | 1029 | $0.001367 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| hono-5236 | baseline | true | true | 11232 / 2354396 |
| hono-5236 | mex | true | true | 9504 / 1819206 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 1 / 1 | 54783 | 0 | 2302428 | 8837 | $0.417471 | 2 | 375874 | $0.417471 |
| mex | 1 / 1 | 53737 | 0 | 1781742 | 7570 | $0.336954 | 2 | 317772 | $0.336954 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
