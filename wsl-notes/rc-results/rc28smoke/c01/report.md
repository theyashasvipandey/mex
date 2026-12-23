# claude · guard-c01

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| node-server-383 | baseline | Agent | no | 24000 | 40 | 2000 | 200 | $0.050300 | 2 | 170 |
| node-server-383 | mex | Agent | no | 24000 | 40 | 2000 | 200 | $0.050300 | 2 | 251 |
| node-server-383 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| node-server-383 | baseline | false | false | n/a |
| node-server-383 | mex | false | false | 376 / 26240 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 0 / 1 | 24000 | 40 | 2000 | 200 | $0.050300 | 2 | 170 | n/a |
| mex | 0 / 1 | 24000 | 40 | 2000 | 200 | $0.050300 | 2 | 251 | n/a |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
