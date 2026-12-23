# codex · guard-c04

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| hono-5189 | mex | Agent | yes | 29686 | 0 | 456084 | 3102 | $0.136000 | 2 | 123322 |
| hono-5189 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| hono-5236 | mex | Agent | yes | 35820 | 0 | 672365 | 5842 | $0.197297 | 2 | 223461 |
| hono-5236 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| hono-5266 | mex | Agent | yes | 52131 | 0 | 983089 | 10590 | $0.308471 | 2 | 308319 |
| hono-5266 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| hono-5189 | mex | true | true | 464 / 488872 |
| hono-5236 | mex | true | true | 609 / 714027 |
| hono-5266 | mex | false | true | 744 / 1045810 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 0 / 0 | 0 | 0 | 0 | 0 | $0.000000 | 0 | 0 | n/a |
| mex | 3 / 3 | 117637 | 0 | 2111538 | 19534 | $0.641768 | 6 | 655102 | $0.213923 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
