# codex · guard-c06

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| node-server-417 | baseline | Agent | yes | 17665 | 0 | 267258 | 2731 | $0.089366 | 2 | 112111 |
| node-server-417 | mex | Agent | yes | 23476 | 0 | 570200 | 4193 | $0.145902 | 2 | 148890 |
| node-server-417 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| node-server-412 | mex | Agent | yes | 21798 | 0 | 382422 | 2646 | $0.108298 | 2 | 102501 |
| node-server-412 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| node-server-412 | baseline | Agent | yes | 35052 | 0 | 763092 | 4697 | $0.193383 | 2 | 156145 |
| node-server-428 | baseline | Agent | yes | 24206 | 0 | 485406 | 2640 | $0.123353 | 2 | 119836 |
| node-server-428 | mex | Agent | yes | 21814 | 0 | 375078 | 2137 | $0.102506 | 2 | 93893 |
| node-server-428 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| node-server-417 | baseline | true | true | n/a |
| node-server-417 | mex | true | true | 5152 / 597869 |
| node-server-412 | mex | true | true | 5026 / 406866 |
| node-server-412 | baseline | true | true | n/a |
| node-server-428 | baseline | true | true | n/a |
| node-server-428 | mex | true | true | 4288 / 399029 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 3 / 3 | 76923 | 0 | 1515756 | 10068 | $0.406102 | 6 | 388092 | $0.135367 |
| mex | 3 / 3 | 67088 | 0 | 1327700 | 8976 | $0.356706 | 6 | 345284 | $0.118902 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
