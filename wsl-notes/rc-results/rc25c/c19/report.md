# codex · guard-c19

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).
Both arms run MEX. The treatment has 1 seeded entries and the reference has 0.

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| hono-5266 | baseline | Agent | yes | 64144 | 0 | 2540123 | 15033 | $0.532630 | 2 | 456191 |
| hono-5266 | baseline | MEX AI | | 9021 | 0 | 23808 | 881 | $0.001581 | | |
| hono-5266 | mex | Agent | yes | 53931 | 0 | 1829018 | 11120 | $0.401964 | 2 | 396012 |
| hono-5266 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| hono-5266 | baseline | true | true | 14063 / 2619300 |
| hono-5266 | mex | true | true | 13271 / 1894069 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 1 / 1 | 73165 | 0 | 2563931 | 15914 | $0.534211 | 2 | 456191 | $0.534211 |
| mex | 1 / 1 | 53931 | 0 | 1829018 | 11120 | $0.401964 | 2 | 396012 | $0.401964 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
