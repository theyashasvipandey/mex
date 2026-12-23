# claude · guard-c03

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| hono-5189 | baseline | Agent | yes | 14 | 29491 | 175992 | 6014 | $0.195731 | 2 | 84259 |
| hono-5189 | mex | Agent | yes | 18 | 31698 | 244192 | 5696 | $0.208207 | 2 | 159321 |
| hono-5189 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| hono-5236 | mex | Agent | yes | 16 | 32456 | 256343 | 7665 | $0.232140 | 2 | 185912 |
| hono-5236 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| hono-5236 | baseline | Agent | yes | 20 | 33379 | 338831 | 6947 | $0.236909 | 2 | 76324 |
| hono-5266 | baseline | Agent | no | 30 | 78950 | 962019 | 32244 | $0.734502 | 2 | 421876 |
| hono-5266 | mex | Agent | no | 20 | 60637 | 462207 | 17570 | $0.464509 | 2 | 379585 |
| hono-5266 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| hono-5189 | baseline | true | true | n/a |
| hono-5189 | mex | true | true | 2074 / 281604 |
| hono-5236 | mex | true | true | 2216 / 296480 |
| hono-5236 | baseline | true | true | n/a |
| hono-5266 | baseline | true | false | n/a |
| hono-5266 | mex | false | false | 3856 / 540434 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 2 / 3 | 64 | 141820 | 1476842 | 45205 | $1.167142 | 6 | 582459 | $0.583571 |
| mex | 2 / 3 | 54 | 124791 | 962742 | 30931 | $0.904856 | 6 | 724818 | $0.452428 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
