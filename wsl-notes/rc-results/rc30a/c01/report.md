# claude · guard-c01

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| node-server-383 | baseline | Agent | yes | 16 | 28594 | 206318 | 3346 | $0.168500 | 2 | 87574 |
| node-server-383 | mex | Agent | yes | 22 | 36646 | 344479 | 6163 | $0.242706 | 2 | 115159 |
| node-server-383 | mex | MEX AI | | 4 | 11835 | 0 | 2005 | $0.002482 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| node-server-383 | baseline | true | true | n/a |
| node-server-383 | mex | true | true | 2582 / 387310 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 1 / 1 | 16 | 28594 | 206318 | 3346 | $0.168500 | 2 | 87574 | $0.168500 |
| mex | 1 / 1 | 26 | 48481 | 344479 | 8168 | $0.245188 | 2 | 115159 | $0.245188 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
