# codex · guard-c06

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| node-server-417 | baseline | Agent | yes | 25484 | 0 | 362478 | 4457 | $0.131786 | 2 | 147811 |
| node-server-417 | mex | Agent | yes | 30885 | 0 | 603226 | 5094 | $0.173033 | 2 | 206699 |
| node-server-417 | mex | MEX AI | | 22323 | 0 | 0 | 338 | $0.002401 | | |
| node-server-412 | mex | Agent | yes | 31412 | 0 | 643984 | 5430 | $0.181522 | 2 | 203196 |
| node-server-412 | mex | MEX AI | | 10004 | 0 | 0 | 236 | $0.001118 | | |
| node-server-412 | baseline | Agent | yes | 25789 | 0 | 436522 | 5584 | $0.151070 | 2 | 186873 |
| node-server-428 | baseline | Agent | yes | 32355 | 0 | 425738 | 3758 | $0.144864 | 2 | 131028 |
| node-server-428 | mex | Agent | yes | 43385 | 0 | 930518 | 5730 | $0.237122 | 2 | 211376 |
| node-server-428 | mex | MEX AI | | 10006 | 0 | 0 | 295 | $0.001148 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| node-server-417 | baseline | true | true | n/a |
| node-server-417 | mex | true | true | 5364 / 639205 |
| node-server-412 | mex | true | true | 10215 / 680826 |
| node-server-412 | baseline | true | true | n/a |
| node-server-428 | baseline | true | true | n/a |
| node-server-428 | mex | true | true | 16990 / 979633 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 3 / 3 | 83628 | 0 | 1224738 | 13799 | $0.427720 | 6 | 465712 | $0.142573 |
| mex | 3 / 3 | 148015 | 0 | 2177728 | 17123 | $0.596345 | 6 | 621271 | $0.198782 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
