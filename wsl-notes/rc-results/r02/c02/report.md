# codex · guard-c02

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| node-server-383 | mex | Agent | yes | 35668 | 0 | 570536 | 4107 | $0.169460 | 2 | 209222 |
| node-server-383 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| node-server-383 | baseline | Agent | yes | 28567 | 0 | 447249 | 4255 | $0.144409 | 2 | 149432 |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| node-server-383 | mex | true | true | 4312 / 610311 |
| node-server-383 | baseline | true | true | n/a |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 1 / 1 | 28567 | 0 | 447249 | 4255 | $0.144409 | 2 | 149432 | $0.144409 |
| mex | 1 / 1 | 35668 | 0 | 570536 | 4107 | $0.169460 | 2 | 209222 | $0.169460 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
