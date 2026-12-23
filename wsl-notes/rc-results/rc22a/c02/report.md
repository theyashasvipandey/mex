# codex · guard-c02

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| node-server-383 | mex | Agent | yes | 32776 | 0 | 463392 | 2463 | $0.136521 | 2 | 112628 |
| node-server-383 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| node-server-383 | baseline | Agent | yes | 19596 | 0 | 375086 | 2480 | $0.101501 | 2 | 97846 |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| node-server-383 | mex | true | true | 3780 / 498631 |
| node-server-383 | baseline | true | true | n/a |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 1 / 1 | 19596 | 0 | 375086 | 2480 | $0.101501 | 2 | 97846 | $0.101501 |
| mex | 1 / 1 | 32776 | 0 | 463392 | 2463 | $0.136521 | 2 | 112628 | $0.136521 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
