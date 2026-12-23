# codex · guard-c06

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| node-server-417 | mex | Agent | yes | 27157 | 0 | 466992 | 5118 | $0.152193 | 2 | 184329 |
| node-server-417 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| node-server-412 | mex | Agent | yes | 32449 | 0 | 530242 | 6902 | $0.186942 | 2 | 223275 |
| node-server-412 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| node-server-428 | mex | Agent | yes | 33522 | 0 | 523954 | 3193 | $0.151369 | 2 | 135585 |
| node-server-428 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| node-server-417 | mex | true | true | 720 / 499267 |
| node-server-412 | mex | true | true | 756 / 569593 |
| node-server-428 | mex | true | true | 400 / 560669 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 0 / 0 | 0 | 0 | 0 | 0 | $0.000000 | 0 | 0 | n/a |
| mex | 3 / 3 | 93128 | 0 | 1521188 | 15213 | $0.490505 | 6 | 543189 | $0.163502 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
