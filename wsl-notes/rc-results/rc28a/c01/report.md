# claude · guard-c01

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| node-server-383 | baseline | Agent | yes | 14 | 43905 | 180683 | 3733 | $0.231046 | 2 | 87352 |
| node-server-383 | mex | Agent | yes | 24 | 38316 | 327692 | 4158 | $0.227661 | 2 | 74539 |
| node-server-383 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| node-server-383 | baseline | true | true | n/a |
| node-server-383 | mex | true | true | unavailable |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 1 / 1 | 14 | 43905 | 180683 | 3733 | $0.231046 | 2 | 87352 | $0.231046 |
| mex | 1 / 1 | 24 | 38316 | 327692 | 4158 | $0.227661 | 2 | 74539 | $0.227661 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
