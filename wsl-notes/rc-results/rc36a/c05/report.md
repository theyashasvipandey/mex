# claude · guard-c05

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| node-server-417 | mex | Agent | yes | 16 | 31151 | 214622 | 3847 | $0.184568 | 2 | 108965 |
| node-server-417 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| node-server-417 | baseline | Agent | yes | 12 | 31961 | 150702 | 3277 | $0.175708 | 2 | 77921 |
| node-server-412 | baseline | Agent | yes | 14 | 30005 | 209584 | 4908 | $0.190086 | 2 | 61725 |
| node-server-412 | mex | Agent | yes | 16 | 29144 | 237782 | 4955 | $0.189936 | 2 | 73898 |
| node-server-412 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| node-server-428 | mex | Agent | yes | 24 | 35971 | 426843 | 4054 | $0.227156 | 2 | 92583 |
| node-server-428 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| node-server-428 | baseline | Agent | yes | 14 | 34785 | 229372 | 3212 | $0.194225 | 2 | 72130 |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| node-server-417 | mex | true | true | unavailable |
| node-server-417 | baseline | true | true | n/a |
| node-server-412 | baseline | true | true | n/a |
| node-server-412 | mex | true | true | 2538 / 271897 |
| node-server-428 | mex | true | true | 3302 / 466892 |
| node-server-428 | baseline | true | true | n/a |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 3 / 3 | 40 | 96751 | 589658 | 11397 | $0.560020 | 6 | 211776 | $0.186673 |
| mex | 3 / 3 | 56 | 96266 | 879247 | 12856 | $0.601661 | 6 | 275446 | $0.200554 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
