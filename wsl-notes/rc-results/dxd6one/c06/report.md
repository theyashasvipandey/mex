# codex · guard-c06

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| node-server-417 | baseline | Agent | yes | 25898 | 0 | 448352 | 4380 | $0.140431 | 2 | 169485 |
| node-server-417 | mex | Agent | yes | 37255 | 0 | 668440 | 6637 | $0.207724 | 2 | 236592 |
| node-server-417 | mex | MEX AI | | 22317 | 0 | 0 | 572 | $0.002518 | | |
| node-server-412 | mex | Agent | yes | 36232 | 0 | 738761 | 6550 | $0.211840 | 2 | 241666 |
| node-server-412 | mex | MEX AI | | 27565 | 0 | 23808 | 1076 | $0.003533 | | |
| node-server-412 | baseline | Agent | yes | 26177 | 0 | 439511 | 5564 | $0.151945 | 2 | 176544 |
| node-server-428 | baseline | Agent | yes | 35534 | 0 | 536966 | 4274 | $0.167505 | 2 | 160610 |
| node-server-428 | mex | Agent | yes | 34979 | 0 | 681009 | 4930 | $0.187359 | 2 | 206805 |
| node-server-428 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| node-server-417 | baseline | true | true | n/a |
| node-server-417 | mex | true | true | 5857 / 712332 |
| node-server-412 | mex | true | true | 11552 / 781543 |
| node-server-412 | baseline | true | true | n/a |
| node-server-428 | baseline | true | true | n/a |
| node-server-428 | mex | true | true | 16865 / 720918 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 3 / 3 | 87609 | 0 | 1424829 | 14218 | $0.459881 | 6 | 506639 | $0.153294 |
| mex | 3 / 3 | 158348 | 0 | 2112018 | 19765 | $0.612973 | 6 | 685063 | $0.204324 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
