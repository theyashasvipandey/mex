# codex · guard-c04

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| hono-5189 | mex | Agent | yes | 35317 | 0 | 532976 | 3143 | $0.155362 | 2 | 117396 |
| hono-5189 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| hono-5189 | baseline | Agent | yes | 30346 | 0 | 342941 | 2935 | $0.124336 | 2 | 93905 |
| hono-5236 | baseline | Agent | yes | 34386 | 0 | 513867 | 6016 | $0.180319 | 2 | 173980 |
| hono-5236 | mex | Agent | yes | 46951 | 0 | 678647 | 6355 | $0.225317 | 2 | 193233 |
| hono-5236 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| hono-5266 | mex | Agent | no | 56220 | 0 | 1100670 | 10293 | $0.325437 | 2 | 286975 |
| hono-5266 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| hono-5266 | baseline | Agent | no | 47697 | 0 | 739498 | 10187 | $0.271214 | 2 | 273108 |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| hono-5189 | mex | true | true | 3179 / 571436 |
| hono-5189 | baseline | true | true | n/a |
| hono-5236 | baseline | true | true | n/a |
| hono-5236 | mex | true | true | 4253 / 731953 |
| hono-5266 | mex | false | false | 7960 / 1167183 |
| hono-5266 | baseline | false | false | n/a |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 2 / 3 | 112429 | 0 | 1596306 | 19138 | $0.575869 | 6 | 540993 | $0.287934 |
| mex | 2 / 3 | 138488 | 0 | 2312293 | 19791 | $0.706115 | 6 | 597604 | $0.353058 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
