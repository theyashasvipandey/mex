# codex · guard-c04

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| hono-5189 | mex | Agent | yes | 55792 | 0 | 2627522 | 9691 | $0.471246 | 2 | 307511 |
| hono-5189 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| hono-5189 | baseline | Agent | yes | 38915 | 0 | 844575 | 5135 | $0.213638 | 2 | 163815 |
| hono-5236 | baseline | Agent | yes | 29519 | 0 | 604905 | 4569 | $0.165218 | 2 | 160283 |
| hono-5236 | mex | Agent | yes | 47804 | 0 | 1876652 | 7610 | $0.359373 | 2 | 318741 |
| hono-5236 | mex | MEX AI | | 9130 | 0 | 23808 | 936 | $0.001619 | | |
| hono-5266 | mex | Agent | yes | 66380 | 0 | 1516524 | 13083 | $0.415242 | 2 | 362485 |
| hono-5266 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| hono-5266 | baseline | Agent | yes | 51012 | 0 | 1081690 | 10844 | $0.318633 | 2 | 281218 |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| hono-5189 | mex | true | true | 11880 / 2693005 |
| hono-5189 | baseline | true | true | n/a |
| hono-5236 | baseline | true | true | n/a |
| hono-5236 | mex | true | true | 13513 / 1932066 |
| hono-5266 | mex | true | true | 12312 / 1595987 |
| hono-5266 | baseline | true | true | n/a |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 3 / 3 | 119446 | 0 | 2531170 | 20548 | $0.697489 | 6 | 605316 | $0.232496 |
| mex | 3 / 3 | 179106 | 0 | 6044506 | 31320 | $1.247481 | 6 | 988737 | $0.415827 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
