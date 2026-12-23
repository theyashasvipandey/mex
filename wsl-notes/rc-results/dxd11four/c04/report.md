# codex · guard-c04

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| hono-5189 | mex | Agent | yes | 31026 | 0 | 398995 | 2626 | $0.128212 | 2 | 104709 |
| hono-5189 | mex | MEX AI | | 54083 | 0 | 0 | 572 | $0.005694 | | |
| hono-5236 | mex | Agent | yes | 48932 | 0 | 817170 | 8602 | $0.265601 | 2 | 245465 |
| hono-5236 | mex | MEX AI | | 29325 | 0 | 23808 | 1150 | $0.003746 | | |
| hono-5266 | mex | Agent | no | 48115 | 0 | 867267 | 9791 | $0.280867 | 2 | 296300 |
| hono-5266 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| hono-5189 | mex | true | true | 3987 / 432647 |
| hono-5236 | mex | true | true | 7260 / 874704 |
| hono-5266 | mex | false | false | 9822 / 925173 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 0 / 0 | 0 | 0 | 0 | 0 | $0.000000 | 0 | 0 | n/a |
| mex | 2 / 3 | 211481 | 0 | 2107240 | 22741 | $0.684119 | 6 | 646474 | $0.342060 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
