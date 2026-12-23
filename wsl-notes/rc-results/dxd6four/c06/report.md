# codex · guard-c06

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| node-server-417 | mex | Agent | yes | 30904 | 0 | 484128 | 4945 | $0.159671 | 2 | 225049 |
| node-server-417 | mex | MEX AI | | 22323 | 0 | 0 | 482 | $0.002473 | | |
| node-server-412 | mex | Agent | yes | 35403 | 0 | 524723 | 5400 | $0.177278 | 2 | 221975 |
| node-server-412 | mex | MEX AI | | 7828 | 0 | 2176 | 190 | $0.000900 | | |
| node-server-428 | mex | Agent | yes | 32883 | 0 | 420810 | 3092 | $0.138767 | 2 | 117650 |
| node-server-428 | mex | MEX AI | | 7830 | 0 | 2176 | 196 | $0.000903 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| node-server-417 | mex | true | true | 4472 / 519977 |
| node-server-412 | mex | true | true | 6116 / 565526 |
| node-server-428 | mex | true | true | 5762 / 456785 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 0 / 0 | 0 | 0 | 0 | 0 | $0.000000 | 0 | 0 | n/a |
| mex | 3 / 3 | 137171 | 0 | 1434013 | 14305 | $0.479992 | 6 | 564674 | $0.159997 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
