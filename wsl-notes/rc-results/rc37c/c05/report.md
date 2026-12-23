# claude · guard-c05

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| node-server-417 | mex | Agent | yes | 22 | 43347 | 299853 | 5274 | $0.256157 | 2 | 124619 |
| node-server-417 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| node-server-417 | baseline | Agent | yes | 14 | 32080 | 183610 | 3860 | $0.185309 | 2 | 83244 |
| node-server-412 | baseline | Agent | yes | 16 | 33833 | 257105 | 6806 | $0.229135 | 2 | 82239 |
| node-server-412 | mex | Agent | yes | 12 | 24728 | 156264 | 3562 | $0.150182 | 2 | 58691 |
| node-server-412 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| node-server-428 | mex | Agent | yes | 14 | 29815 | 228864 | 2648 | $0.168654 | 2 | 54260 |
| node-server-428 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| node-server-428 | baseline | Agent | yes | 16 | 36249 | 263863 | 3659 | $0.208004 | 2 | 83843 |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| node-server-417 | mex | true | true | 2620 / 348496 |
| node-server-417 | baseline | true | true | n/a |
| node-server-412 | baseline | true | true | n/a |
| node-server-412 | mex | true | true | 1960 / 184566 |
| node-server-428 | mex | true | true | 1876 / 261341 |
| node-server-428 | baseline | true | true | n/a |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 3 / 3 | 46 | 102162 | 704578 | 14325 | $0.622448 | 6 | 249326 | $0.207483 |
| mex | 3 / 3 | 48 | 97890 | 684981 | 11484 | $0.574994 | 6 | 237570 | $0.191665 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
