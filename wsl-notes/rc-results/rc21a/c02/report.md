# codex · guard-c02

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| node-server-383 | mex | Agent | yes | 21649 | 0 | 439017 | 3248 | $0.119680 | 2 | 129785 |
| node-server-383 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| node-server-383 | baseline | Agent | yes | 19874 | 0 | 366278 | 2578 | $0.102156 | 2 | 106081 |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| node-server-383 | mex | true | true | 4664 / 463914 |
| node-server-383 | baseline | true | true | n/a |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 1 / 1 | 19874 | 0 | 366278 | 2578 | $0.102156 | 2 | 106081 | $0.102156 |
| mex | 1 / 1 | 21649 | 0 | 439017 | 3248 | $0.119680 | 2 | 129785 | $0.119680 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
