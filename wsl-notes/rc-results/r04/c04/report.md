# codex · guard-c04

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| hono-5189 | mex | Agent | yes | 34717 | 0 | 387563 | 2692 | $0.135110 | 2 | 92210 |
| hono-5189 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| hono-5189 | baseline | Agent | yes | 33791 | 0 | 385783 | 2248 | $0.128640 | 2 | 77725 |
| hono-5236 | baseline | Agent | yes | 47505 | 0 | 523775 | 7157 | $0.218958 | 2 | 205979 |
| hono-5236 | mex | Agent | yes | 48922 | 0 | 816262 | 7765 | $0.257120 | 2 | 232424 |
| hono-5236 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| hono-5266 | mex | Agent | no | 48704 | 0 | 854624 | 10705 | $0.289920 | 2 | 288783 |
| hono-5266 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| hono-5266 | baseline | Agent | yes | 51996 | 0 | 966125 | 12150 | $0.322105 | 2 | 330539 |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| hono-5189 | mex | true | true | 2431 / 424972 |
| hono-5189 | baseline | true | true | n/a |
| hono-5236 | baseline | true | true | n/a |
| hono-5236 | mex | true | true | 4114 / 872949 |
| hono-5266 | mex | false | false | 6500 / 914033 |
| hono-5266 | baseline | false | true | n/a |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 3 / 3 | 133292 | 0 | 1875683 | 21555 | $0.669702 | 6 | 614243 | $0.223234 |
| mex | 2 / 3 | 132343 | 0 | 2058449 | 21162 | $0.682151 | 6 | 613417 | $0.341075 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
