# codex · guard-c27

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).
Both arms run MEX. The treatment has 1 seeded entries and the reference has 0.

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| node-server-412 | baseline | Agent | yes | 25627 | 0 | 1027223 | 4397 | $0.197946 | 2 | 190194 |
| node-server-412 | baseline | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| node-server-412 | mex | Agent | yes | 34567 | 0 | 824824 | 3464 | $0.186256 | 2 | 147317 |
| node-server-412 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| node-server-412 | baseline | true | true | 13006 / 1057247 |
| node-server-412 | mex | true | true | 9848 / 862855 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 1 / 1 | 25627 | 0 | 1027223 | 4397 | $0.197946 | 2 | 190194 | $0.197946 |
| mex | 1 / 1 | 34567 | 0 | 824824 | 3464 | $0.186256 | 2 | 147317 | $0.186256 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
