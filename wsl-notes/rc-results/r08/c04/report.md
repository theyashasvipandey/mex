# codex · guard-c04

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| hono-5189 | mex | Agent | yes | 40265 | 0 | 503621 | 3070 | $0.161592 | 2 | 106784 |
| hono-5189 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| hono-5189 | baseline | Agent | yes | 28316 | 0 | 325651 | 2591 | $0.115107 | 2 | 94511 |
| hono-5236 | baseline | Agent | yes | 36149 | 0 | 566773 | 5344 | $0.182415 | 2 | 163098 |
| hono-5236 | mex | Agent | yes | 44685 | 0 | 689476 | 7209 | $0.230408 | 2 | 217775 |
| hono-5236 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| hono-5266 | mex | Agent | no | 59000 | 0 | 1091027 | 11368 | $0.340783 | 2 | 312162 |
| hono-5266 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| hono-5266 | baseline | Agent | no | 56933 | 0 | 988362 | 12580 | $0.338502 | 2 | 333552 |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| hono-5189 | mex | true | true | 2805 / 546956 |
| hono-5189 | baseline | true | true | n/a |
| hono-5236 | baseline | true | true | n/a |
| hono-5236 | mex | true | true | 3740 / 741370 |
| hono-5266 | mex | false | false | 7020 / 1161395 |
| hono-5266 | baseline | false | false | n/a |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 2 / 3 | 121398 | 0 | 1880786 | 20515 | $0.636025 | 6 | 591161 | $0.318012 |
| mex | 2 / 3 | 143950 | 0 | 2284124 | 21647 | $0.732782 | 6 | 636721 | $0.366391 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
