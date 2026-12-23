# codex · guard-c06

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| node-server-417 | baseline | Agent | yes | 30239 | 0 | 518871 | 5773 | $0.170095 | 2 | 201661 |
| node-server-417 | mex | Agent | yes | 33326 | 0 | 553700 | 5453 | $0.176552 | 2 | 193896 |
| node-server-417 | mex | MEX AI | | 22323 | 0 | 0 | 245 | $0.002355 | | |
| node-server-412 | mex | Agent | yes | 30250 | 0 | 494742 | 3848 | $0.148454 | 2 | 151496 |
| node-server-412 | mex | MEX AI | | 10004 | 0 | 0 | 115 | $0.001058 | | |
| node-server-412 | baseline | Agent | yes | 24816 | 0 | 367032 | 5181 | $0.138145 | 2 | 164568 |
| node-server-428 | baseline | Agent | yes | 31953 | 0 | 385433 | 3884 | $0.141289 | 2 | 119475 |
| node-server-428 | mex | Agent | yes | 37513 | 0 | 604944 | 4493 | $0.180450 | 2 | 165153 |
| node-server-428 | mex | MEX AI | | 10006 | 0 | 0 | 180 | $0.001091 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| node-server-417 | baseline | true | true | n/a |
| node-server-417 | mex | true | true | 3381 / 592479 |
| node-server-412 | mex | true | true | 6415 / 528840 |
| node-server-412 | baseline | true | true | n/a |
| node-server-428 | baseline | true | true | n/a |
| node-server-428 | mex | true | true | 8936 / 646950 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 3 / 3 | 87008 | 0 | 1271336 | 14838 | $0.449530 | 6 | 485704 | $0.149843 |
| mex | 3 / 3 | 143422 | 0 | 1653386 | 14334 | $0.509960 | 6 | 510545 | $0.169987 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
