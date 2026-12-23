# codex · guard-c06

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| node-server-417 | baseline | Agent | yes | 28930 | 0 | 458143 | 4873 | $0.152404 | 2 | 177713 |
| node-server-417 | mex | Agent | yes | 36996 | 0 | 733365 | 7027 | $0.217599 | 2 | 241659 |
| node-server-417 | mex | MEX AI | | 22290 | 0 | 0 | 376 | to confirm | | |
| node-server-412 | mex | Agent | yes | 38263 | 0 | 918626 | 6752 | $0.235909 | 2 | 279522 |
| node-server-412 | mex | MEX AI | | 9989 | 0 | 0 | 203 | to confirm | | |
| node-server-412 | baseline | Agent | yes | 29307 | 0 | 660977 | 6070 | $0.185412 | 2 | 205039 |
| node-server-428 | baseline | Agent | yes | 24544 | 0 | 373306 | 2972 | $0.116139 | 2 | 102999 |
| node-server-428 | mex | Agent | yes | 42946 | 0 | 746775 | 4000 | $0.200569 | 2 | 195740 |
| node-server-428 | mex | MEX AI | | 39164 | 0 | 31744 | 1517 | to confirm | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| node-server-417 | baseline | true | true | n/a |
| node-server-417 | mex | true | true | 5292 / 777388 |
| node-server-412 | mex | true | true | 8544 / 963641 |
| node-server-412 | baseline | true | true | n/a |
| node-server-428 | baseline | true | true | n/a |
| node-server-428 | mex | true | true | 6900 / 793721 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 3 / 3 | 82781 | 0 | 1492426 | 13915 | $0.453955 | 6 | 485751 | $0.151318 |
| mex | 3 / 3 | 189648 | 0 | 2430510 | 19875 | to confirm | 6 | 716921 | to confirm |

List prices to confirm for unknown.

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
