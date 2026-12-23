# codex · guard-c21

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).
Both arms run MEX. The treatment has 1 seeded entries and the reference has 1.

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| node-server-412 | baseline | Agent | yes | 34995 | 0 | 693967 | 2966 | $0.169047 | 2 | 125567 |
| node-server-412 | baseline | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| node-server-412 | mex | Agent | yes | 25417 | 0 | 491150 | 3211 | $0.132059 | 2 | 125456 |
| node-server-412 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| node-server-412 | baseline | true | true | 8521 / 731928 |
| node-server-412 | mex | true | true | 6735 / 519778 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 1 / 1 | 34995 | 0 | 693967 | 2966 | $0.169047 | 2 | 125567 | $0.169047 |
| mex | 1 / 1 | 25417 | 0 | 491150 | 3211 | $0.132059 | 2 | 125456 | $0.132059 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
