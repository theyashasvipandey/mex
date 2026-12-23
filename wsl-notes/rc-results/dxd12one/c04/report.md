# codex · guard-c04

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| hono-5189 | mex | Agent | yes | 49969 | 0 | 1568462 | 5619 | $0.312974 | 2 | 286848 |
| hono-5189 | mex | MEX AI | | 80090 | 0 | 2176 | 791 | $0.008426 | | |
| hono-5189 | baseline | Agent | yes | 27954 | 0 | 378004 | 2496 | $0.118668 | 2 | 99618 |
| hono-5236 | baseline | Agent | yes | 37154 | 0 | 608979 | 7171 | $0.206916 | 2 | 207416 |
| hono-5236 | mex | Agent | yes | 52300 | 0 | 1174370 | 8514 | $0.307177 | 2 | 317351 |
| hono-5236 | mex | MEX AI | | 3327 | 0 | 7936 | 286 | $0.000555 | | |
| hono-5266 | mex | Agent | yes | 69256 | 0 | 1519876 | 13496 | $0.425460 | 2 | 390462 |
| hono-5266 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| hono-5266 | baseline | Agent | no | 46355 | 0 | 692335 | 10017 | $0.262113 | 2 | 258632 |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| hono-5189 | mex | true | true | 5236 / 1624050 |
| hono-5189 | baseline | true | true | n/a |
| hono-5236 | baseline | true | true | n/a |
| hono-5236 | mex | true | true | 7950 / 1235184 |
| hono-5266 | mex | true | true | 10416 / 1602628 |
| hono-5266 | baseline | false | false | n/a |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 2 / 3 | 111463 | 0 | 1679318 | 19684 | $0.587698 | 6 | 565666 | $0.293849 |
| mex | 3 / 3 | 254942 | 0 | 4272820 | 28706 | $1.054592 | 6 | 994661 | $0.351531 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
