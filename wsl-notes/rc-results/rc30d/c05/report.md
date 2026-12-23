# claude · guard-c05

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| node-server-417 | mex | Agent | yes | 18 | 26265 | 242234 | 3924 | $0.168559 | 2 | 69079 |
| node-server-417 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| node-server-417 | baseline | Agent | yes | 12 | 29657 | 142908 | 3300 | $0.165943 | 2 | 58674 |
| node-server-412 | baseline | Agent | yes | 22 | 34216 | 375161 | 8659 | $0.261014 | 2 | 154314 |
| node-server-412 | mex | Agent | yes | 24 | 37560 | 397316 | 7041 | $0.260430 | 2 | 150034 |
| node-server-412 | mex | MEX AI | | 6 | 12246 | 9589 | 3554 | $0.003404 | | |
| node-server-428 | mex | Agent | yes | 14 | 32128 | 234487 | 2513 | $0.177119 | 2 | 54954 |
| node-server-428 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| node-server-428 | baseline | Agent | yes | 16 | 35653 | 274234 | 3691 | $0.206977 | 2 | 58239 |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| node-server-417 | mex | true | true | 2220 / 272441 |
| node-server-417 | baseline | true | true | n/a |
| node-server-412 | baseline | true | true | n/a |
| node-server-412 | mex | true | true | unavailable |
| node-server-428 | mex | true | true | 2359 / 269142 |
| node-server-428 | baseline | true | true | n/a |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 3 / 3 | 50 | 99526 | 792303 | 15650 | $0.633934 | 6 | 271227 | $0.211311 |
| mex | 3 / 3 | 62 | 108199 | 883626 | 17032 | $0.609512 | 6 | 274067 | $0.203171 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
