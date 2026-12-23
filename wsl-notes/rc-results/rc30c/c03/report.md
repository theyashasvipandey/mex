# claude · guard-c03

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| hono-5189 | baseline | Agent | yes | 20 | 34374 | 303916 | 9597 | $0.263898 | 2 | 132499 |
| hono-5189 | mex | Agent | yes | 18 | 26576 | 201466 | 4504 | $0.171527 | 2 | 112496 |
| hono-5189 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| hono-5236 | mex | Agent | yes | 22 | 34292 | 340766 | 5955 | $0.230839 | 2 | 278937 |
| hono-5236 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| hono-5236 | baseline | Agent | yes | 20 | 40897 | 391353 | 9953 | $0.302293 | 2 | 140527 |
| hono-5266 | baseline | Agent | no | 22 | 62097 | 557127 | 20575 | $0.509895 | 2 | 262269 |
| hono-5266 | mex | Agent | yes | 24 | 56836 | 574961 | 20449 | $0.489378 | 2 | 306548 |
| hono-5266 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| hono-5189 | baseline | true | true | n/a |
| hono-5189 | mex | true | true | unavailable |
| hono-5236 | mex | true | true | unavailable |
| hono-5236 | baseline | true | true | n/a |
| hono-5266 | baseline | false | false | n/a |
| hono-5266 | mex | true | true | 3820 / 652270 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 2 / 3 | 62 | 137368 | 1252396 | 40125 | $1.076086 | 6 | 535295 | $0.538043 |
| mex | 3 / 3 | 64 | 117704 | 1117193 | 30908 | $0.891743 | 6 | 697981 | $0.297248 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
