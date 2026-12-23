# claude · guard-c28

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).
Both arms run MEX. The treatment has 1 seeded entries and the reference has 0.

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| novu-chat-mutations | baseline | Agent | yes | 32 | 93644 | 1119216 | 21015 | $0.696712 | 2 | 365823 |
| novu-chat-mutations | baseline | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| novu-chat-mutations | mex | Agent | yes | 30 | 80564 | 838749 | 17010 | $0.576291 | 2 | 238300 |
| novu-chat-mutations | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| novu-chat-mutations | baseline | true | true | 4600 / 1233907 |
| novu-chat-mutations | mex | true | true | 5320 / 936353 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 1 / 1 | 32 | 93644 | 1119216 | 21015 | $0.696712 | 2 | 365823 | $0.696712 |
| mex | 1 / 1 | 30 | 80564 | 838749 | 17010 | $0.576291 | 2 | 238300 | $0.576291 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
