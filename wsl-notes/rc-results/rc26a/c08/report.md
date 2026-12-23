# codex · guard-c08

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| novu-chat-mutations | mex | Agent | yes | 76789 | 0 | 3107552 | 15357 | $0.617903 | 2 | 420907 |
| novu-chat-mutations | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| novu-chat-mutations | baseline | Agent | yes | 59856 | 0 | 1812053 | 15651 | $0.457427 | 2 | 390762 |
| novu-chat-reopen | baseline | Agent | yes | 52176 | 0 | 1443990 | 12714 | $0.375891 | 2 | 333251 |
| novu-chat-reopen | mex | Agent | yes | 75219 | 0 | 2048765 | 14762 | $0.502935 | 2 | 374602 |
| novu-chat-reopen | mex | MEX AI | | 46161 | 0 | 2176 | 2606 | $0.005941 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| novu-chat-mutations | mex | true | true | 43179 / 3199698 |
| novu-chat-mutations | baseline | true | true | n/a |
| novu-chat-reopen | baseline | true | true | n/a |
| novu-chat-reopen | mex | true | true | 37167 / 2138746 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 2 / 2 | 112032 | 0 | 3256043 | 28365 | $0.833318 | 4 | 724013 | $0.416659 |
| mex | 2 / 2 | 198169 | 0 | 5158493 | 32725 | $1.126779 | 4 | 795509 | $0.563389 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
