# codex · guard-c06

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| node-server-417 | baseline | Agent | yes | 26067 | 0 | 452765 | 5209 | $0.149501 | 2 | 170128 |
| node-server-417 | mex | Agent | yes | 37331 | 0 | 649530 | 6392 | $0.203535 | 2 | 214881 |
| node-server-417 | mex | MEX AI | | 22302 | 0 | 0 | 476 | $0.002468 | | |
| node-server-412 | mex | Agent | yes | 40359 | 0 | 670824 | 6490 | $0.212700 | 2 | 224188 |
| node-server-412 | mex | MEX AI | | 9989 | 0 | 0 | 146 | $0.001072 | | |
| node-server-412 | baseline | Agent | yes | 29249 | 0 | 422584 | 4068 | $0.141436 | 2 | 153625 |
| node-server-428 | baseline | Agent | yes | 31931 | 0 | 415393 | 2893 | $0.134331 | 2 | 114846 |
| node-server-428 | mex | Agent | yes | 46183 | 0 | 939484 | 4972 | $0.236034 | 2 | 207313 |
| node-server-428 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| node-server-417 | baseline | true | true | n/a |
| node-server-417 | mex | true | true | 4704 / 693253 |
| node-server-412 | mex | true | true | 8352 / 717673 |
| node-server-412 | baseline | true | true | n/a |
| node-server-428 | baseline | true | true | n/a |
| node-server-428 | mex | true | true | 8564 / 990639 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 3 / 3 | 87247 | 0 | 1290742 | 12170 | $0.425268 | 6 | 438599 | $0.141756 |
| mex | 3 / 3 | 156164 | 0 | 2259838 | 18476 | $0.655810 | 6 | 646382 | $0.218603 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
