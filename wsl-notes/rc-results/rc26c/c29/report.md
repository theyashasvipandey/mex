# codex · guard-c29

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).
Both arms run MEX. The treatment has 1 seeded entries and the reference has 0.

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| novu-chat-mutations | mex | Agent | yes | 70247 | 0 | 2283309 | 14066 | $0.509485 | 2 | 378760 |
| novu-chat-mutations | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| novu-chat-mutations | baseline | Agent | yes | 66157 | 0 | 2332947 | 14572 | $0.511329 | 2 | 398788 |
| novu-chat-mutations | baseline | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| novu-chat-mutations | mex | true | true | 34637 / 2367622 |
| novu-chat-mutations | baseline | true | true | 35148 / 2413676 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 1 / 1 | 66157 | 0 | 2332947 | 14572 | $0.511329 | 2 | 398788 | $0.511329 |
| mex | 1 / 1 | 70247 | 0 | 2283309 | 14066 | $0.509485 | 2 | 378760 | $0.509485 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
