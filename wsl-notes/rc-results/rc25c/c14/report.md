# codex · guard-c14

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).
Both arms run MEX. The treatment has 1 seeded entries and the reference has 0.

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| hono-5236 | mex | Agent | yes | 49040 | 0 | 1615448 | 6841 | $0.328035 | 2 | 264572 |
| hono-5236 | mex | MEX AI | | 20760 | 0 | 2176 | 863 | $0.002529 | | |
| hono-5236 | baseline | Agent | yes | 53360 | 0 | 1279294 | 6503 | $0.299679 | 2 | 239127 |
| hono-5236 | baseline | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| hono-5236 | mex | true | true | 6452 / 1671329 |
| hono-5236 | baseline | true | true | 6696 / 1339157 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 1 / 1 | 53360 | 0 | 1279294 | 6503 | $0.299679 | 2 | 239127 | $0.299679 |
| mex | 1 / 1 | 69800 | 0 | 1617624 | 7704 | $0.330564 | 2 | 264572 | $0.330564 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
