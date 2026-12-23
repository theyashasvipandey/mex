# codex · guard-c27

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).
Both arms run MEX. The treatment has 1 seeded entries and the reference has 0.

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| node-server-412 | baseline | Agent | yes | 33840 | 0 | 574709 | 4366 | $0.168811 | 2 | 154694 |
| node-server-412 | baseline | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| node-server-412 | mex | Agent | yes | 21956 | 0 | 465381 | 2824 | $0.118690 | 2 | 111502 |
| node-server-412 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| node-server-412 | baseline | true | true | 7128 / 612915 |
| node-server-412 | mex | true | true | 7119 / 490161 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 1 / 1 | 33840 | 0 | 574709 | 4366 | $0.168811 | 2 | 154694 | $0.168811 |
| mex | 1 / 1 | 21956 | 0 | 465381 | 2824 | $0.118690 | 2 | 111502 | $0.118690 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
