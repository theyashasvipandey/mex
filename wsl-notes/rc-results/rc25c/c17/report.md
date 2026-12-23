# codex · guard-c17

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).
Both arms run MEX. The treatment has 1 seeded entries and the reference has 0.

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| hono-5266 | baseline | Agent | yes | 64916 | 0 | 2958148 | 12376 | $0.549407 | 2 | 482344 |
| hono-5266 | baseline | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| hono-5266 | mex | Agent | yes | 61835 | 0 | 1726361 | 12925 | $0.425556 | 2 | 361425 |
| hono-5266 | mex | MEX AI | | 22622 | 0 | 0 | 874 | $0.002699 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| hono-5266 | baseline | true | true | 16646 / 3035440 |
| hono-5266 | mex | true | true | 8825 / 1801121 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 1 / 1 | 64916 | 0 | 2958148 | 12376 | $0.549407 | 2 | 482344 | $0.549407 |
| mex | 1 / 1 | 84457 | 0 | 1726361 | 13799 | $0.428255 | 2 | 361425 | $0.428255 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
