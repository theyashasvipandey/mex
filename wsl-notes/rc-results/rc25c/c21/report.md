# codex · guard-c21

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).
Both arms run MEX. The treatment has 1 seeded entries and the reference has 1.

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| node-server-412 | baseline | Agent | yes | 22100 | 0 | 455325 | 3189 | $0.121622 | 2 | 124605 |
| node-server-412 | baseline | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| node-server-412 | mex | Agent | yes | 34472 | 0 | 761703 | 3283 | $0.177944 | 2 | 132426 |
| node-server-412 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| node-server-412 | baseline | true | true | 7471 / 480614 |
| node-server-412 | mex | true | true | 9267 / 799458 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 1 / 1 | 22100 | 0 | 455325 | 3189 | $0.121622 | 2 | 124605 | $0.121622 |
| mex | 1 / 1 | 34472 | 0 | 761703 | 3283 | $0.177944 | 2 | 132426 | $0.177944 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
