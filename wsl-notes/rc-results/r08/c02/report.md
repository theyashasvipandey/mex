# codex · guard-c02

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| node-server-383 | mex | Agent | yes | 39876 | 0 | 863018 | 5878 | $0.224834 | 2 | 238542 |
| node-server-383 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| node-server-383 | baseline | Agent | yes | 32846 | 0 | 508006 | 4882 | $0.165313 | 2 | 170007 |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| node-server-383 | mex | true | true | 5684 / 908772 |
| node-server-383 | baseline | true | true | n/a |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 1 / 1 | 32846 | 0 | 508006 | 4882 | $0.165313 | 2 | 170007 | $0.165313 |
| mex | 1 / 1 | 39876 | 0 | 863018 | 5878 | $0.224834 | 2 | 238542 | $0.224834 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
