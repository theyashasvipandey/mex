# codex · guard-c31

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).
Both arms run MEX. The treatment has 1 seeded entries and the reference has 0.

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| novu-chat-reopen | baseline | Agent | yes | 68474 | 0 | 2194558 | 16623 | $0.522634 | 2 | 429551 |
| novu-chat-reopen | baseline | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| novu-chat-reopen | mex | Agent | yes | 60510 | 0 | 1546416 | 14119 | $0.416852 | 2 | 384066 |
| novu-chat-reopen | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| novu-chat-reopen | baseline | true | true | 40012 / 2279655 |
| novu-chat-reopen | mex | true | true | 30977 / 1621045 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 1 / 1 | 68474 | 0 | 2194558 | 16623 | $0.522634 | 2 | 429551 | $0.522634 |
| mex | 1 / 1 | 60510 | 0 | 1546416 | 14119 | $0.416852 | 2 | 384066 | $0.416852 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
