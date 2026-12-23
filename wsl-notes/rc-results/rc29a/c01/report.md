# claude · guard-c01

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| node-server-383 | baseline | Agent | yes | 14 | 30924 | 190985 | 3135 | $0.174172 | 2 | 82472 |
| node-server-383 | mex | Agent | yes | 22 | 25025 | 291569 | 4140 | $0.170701 | 2 | 64587 |
| node-server-383 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| node-server-383 | baseline | true | true | n/a |
| node-server-383 | mex | true | true | 2582 / 320756 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 1 / 1 | 14 | 30924 | 190985 | 3135 | $0.174172 | 2 | 82472 | $0.174172 |
| mex | 1 / 1 | 22 | 25025 | 291569 | 4140 | $0.170701 | 2 | 64587 | $0.170701 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
