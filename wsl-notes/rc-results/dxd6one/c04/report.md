# codex · guard-c04

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| hono-5189 | mex | Agent | yes | 42481 | 0 | 1441369 | 6262 | $0.291719 | 2 | 289445 |
| hono-5189 | mex | MEX AI | | 73844 | 0 | 7936 | 1006 | $0.007967 | | |
| hono-5189 | baseline | Agent | yes | 27680 | 0 | 345370 | 2730 | $0.117197 | 2 | 102419 |
| hono-5236 | baseline | Agent | yes | 36433 | 0 | 585002 | 6661 | $0.197976 | 2 | 243516 |
| hono-5236 | mex | Agent | yes | 58047 | 0 | 2529006 | 11642 | $0.485415 | 2 | 481759 |
| hono-5236 | mex | MEX AI | | 11153 | 0 | 54561 | 1480 | $0.002401 | | |
| hono-5266 | mex | Agent | no | 74710 | 0 | 1985777 | 14198 | $0.489978 | 2 | 450577 |
| hono-5266 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| hono-5266 | baseline | Agent | yes | 49108 | 0 | 778861 | 10795 | $0.284052 | 2 | 293551 |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| hono-5189 | mex | true | true | 12330 / 1490112 |
| hono-5189 | baseline | true | true | n/a |
| hono-5236 | baseline | true | true | n/a |
| hono-5236 | mex | true | true | 28420 / 2598695 |
| hono-5266 | mex | false | false | 21809 / 2074685 |
| hono-5266 | baseline | false | true | n/a |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 3 / 3 | 113221 | 0 | 1709233 | 20186 | $0.599225 | 6 | 639486 | $0.199742 |
| mex | 2 / 3 | 260235 | 0 | 6018649 | 34588 | $1.277479 | 6 | 1221781 | $0.638739 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
