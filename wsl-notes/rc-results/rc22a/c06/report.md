# codex · guard-c06

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| node-server-417 | baseline | Agent | yes | 17619 | 0 | 284133 | 3160 | $0.095251 | 2 | 104252 |
| node-server-417 | mex | Agent | yes | 20739 | 0 | 363441 | 2911 | $0.106932 | 2 | 111546 |
| node-server-417 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| node-server-412 | mex | Agent | yes | 36864 | 0 | 815781 | 3197 | $0.187276 | 2 | 127436 |
| node-server-412 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| node-server-412 | baseline | Agent | yes | 35530 | 0 | 598798 | 3869 | $0.169630 | 2 | 131503 |
| node-server-428 | baseline | Agent | yes | 25561 | 0 | 545411 | 2759 | $0.133253 | 2 | 111368 |
| node-server-428 | mex | Agent | yes | 32290 | 0 | 495259 | 2517 | $0.139276 | 2 | 95729 |
| node-server-428 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| node-server-417 | baseline | true | true | n/a |
| node-server-417 | mex | true | true | 3990 / 387091 |
| node-server-412 | mex | true | true | 7668 / 855842 |
| node-server-412 | baseline | true | true | n/a |
| node-server-428 | baseline | true | true | n/a |
| node-server-428 | mex | true | true | 5628 / 530066 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 3 / 3 | 78710 | 0 | 1428342 | 9788 | $0.398134 | 6 | 347123 | $0.132711 |
| mex | 3 / 3 | 89893 | 0 | 1674481 | 8625 | $0.433484 | 6 | 334711 | $0.144495 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
