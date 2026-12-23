# claude · guard-c30

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).
Both arms run MEX. The treatment has 1 seeded entries and the reference has 0.

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| novu-chat-reopen | mex | Agent | yes | 34 | 97236 | 1299852 | 21196 | $0.730957 | 2 | 190530 |
| novu-chat-reopen | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| novu-chat-reopen | baseline | Agent | yes | 32 | 112044 | 1358139 | 22629 | $0.810344 | 2 | 286775 |
| novu-chat-reopen | baseline | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| novu-chat-reopen | mex | true | true | 7880 / 1418318 |
| novu-chat-reopen | baseline | true | true | 7702 / 1492844 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 1 / 1 | 32 | 112044 | 1358139 | 22629 | $0.810344 | 2 | 286775 | $0.810344 |
| mex | 1 / 1 | 34 | 97236 | 1299852 | 21196 | $0.730957 | 2 | 190530 | $0.730957 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
