# codex · guard-c06

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| node-server-417 | mex | Agent | yes | 31094 | 0 | 567692 | 5535 | $0.174307 | 2 | 221567 |
| node-server-417 | mex | MEX AI | | 20144 | 0 | 2176 | 348 | $0.002210 | | |
| node-server-412 | mex | Agent | yes | 25457 | 0 | 371063 | 4598 | $0.134000 | 2 | 197381 |
| node-server-412 | mex | MEX AI | | 28025 | 0 | 23808 | 1423 | $0.003752 | | |
| node-server-428 | mex | Agent | yes | 24229 | 0 | 307848 | 2409 | $0.103333 | 2 | 100558 |
| node-server-428 | mex | MEX AI | | 10005 | 0 | 0 | 104 | $0.001053 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| node-server-417 | mex | true | true | 2875 / 604321 |
| node-server-412 | mex | true | true | 4318 / 401118 |
| node-server-428 | mex | true | true | 3302 / 334486 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 0 / 0 | 0 | 0 | 0 | 0 | $0.000000 | 0 | 0 | n/a |
| mex | 3 / 3 | 138954 | 0 | 1272587 | 14417 | $0.418655 | 6 | 519506 | $0.139552 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
