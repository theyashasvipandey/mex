# codex · guard-c21

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).
Both arms run MEX. The treatment has 1 seeded entries and the reference has 1.

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| node-server-412 | baseline | Agent | yes | 20686 | 0 | 476851 | 2911 | $0.118167 | 2 | 141302 |
| node-server-412 | baseline | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| node-server-412 | mex | Agent | yes | 38397 | 0 | 629613 | 2926 | $0.169015 | 2 | 137461 |
| node-server-412 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| node-server-412 | baseline | true | true | 7486 / 500448 |
| node-server-412 | mex | true | true | 8138 / 670936 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 1 / 1 | 20686 | 0 | 476851 | 2911 | $0.118167 | 2 | 141302 | $0.118167 |
| mex | 1 / 1 | 38397 | 0 | 629613 | 2926 | $0.169015 | 2 | 137461 | $0.169015 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
