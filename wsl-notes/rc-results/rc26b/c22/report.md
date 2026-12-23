# codex · guard-c22

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).
Both arms run MEX. The treatment has 1 seeded entries and the reference has 1.

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| novu-chat-reopen | mex | Agent | yes | 68278 | 0 | 1557056 | 13151 | $0.423772 | 2 | 348328 |
| novu-chat-reopen | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| novu-chat-reopen | baseline | Agent | yes | 74983 | 0 | 3184668 | 17175 | $0.640183 | 2 | 489195 |
| novu-chat-reopen | baseline | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| novu-chat-reopen | mex | true | true | 29941 / 1638485 |
| novu-chat-reopen | baseline | true | true | 53961 / 3276826 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 1 / 1 | 74983 | 0 | 3184668 | 17175 | $0.640183 | 2 | 489195 | $0.640183 |
| mex | 1 / 1 | 68278 | 0 | 1557056 | 13151 | $0.423772 | 2 | 348328 | $0.423772 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
