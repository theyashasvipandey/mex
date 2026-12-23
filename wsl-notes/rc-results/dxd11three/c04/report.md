# codex · guard-c04

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| hono-5189 | mex | Agent | yes | 29211 | 0 | 389432 | 2543 | $0.122795 | 2 | 105255 |
| hono-5189 | mex | MEX AI | | 51910 | 0 | 2176 | 527 | $0.005476 | | |
| hono-5236 | mex | Agent | yes | 39135 | 0 | 517304 | 5392 | $0.183920 | 2 | 169959 |
| hono-5236 | mex | MEX AI | | 12836 | 0 | 23808 | 742 | $0.001893 | | |
| hono-5266 | mex | Agent | no | 44221 | 0 | 554832 | 8668 | $0.230605 | 2 | 240761 |
| hono-5266 | mex | MEX AI | | 16408 | 0 | 0 | 119 | $0.001700 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| hono-5189 | mex | true | true | 3310 / 421186 |
| hono-5236 | mex | true | true | 4444 / 561831 |
| hono-5266 | mex | false | false | 5979 / 607721 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 0 / 0 | 0 | 0 | 0 | 0 | $0.000000 | 0 | 0 | n/a |
| mex | 2 / 3 | 193721 | 0 | 1487552 | 17991 | $0.546390 | 6 | 515975 | $0.273195 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
