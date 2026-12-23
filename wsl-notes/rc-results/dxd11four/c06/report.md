# codex · guard-c06

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| node-server-417 | mex | Agent | yes | 26586 | 0 | 437055 | 4721 | $0.144087 | 2 | 171744 |
| node-server-417 | mex | MEX AI | | 20141 | 0 | 2176 | 587 | $0.002329 | | |
| node-server-412 | mex | Agent | yes | 24450 | 0 | 376808 | 4363 | $0.130211 | 2 | 162420 |
| node-server-412 | mex | MEX AI | | 24252 | 0 | 15872 | 1351 | $0.003259 | | |
| node-server-428 | mex | Agent | yes | 33707 | 0 | 389469 | 3979 | $0.146151 | 2 | 138238 |
| node-server-428 | mex | MEX AI | | 10004 | 0 | 0 | 149 | $0.001075 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| node-server-417 | mex | true | true | 4410 / 468362 |
| node-server-412 | mex | true | true | 6282 / 405621 |
| node-server-428 | mex | true | true | 6956 / 427155 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 0 / 0 | 0 | 0 | 0 | 0 | $0.000000 | 0 | 0 | n/a |
| mex | 3 / 3 | 139140 | 0 | 1221380 | 15150 | $0.427113 | 6 | 472402 | $0.142371 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
