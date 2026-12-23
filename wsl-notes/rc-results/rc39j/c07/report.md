# claude · guard-c07

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| novu-chat-mutations | baseline | Agent | yes | 34 | 111161 | 1397989 | 27411 | $0.858621 | 2 | 302103 |
| novu-chat-mutations | mex | Agent | yes | 34 | 106570 | 1258675 | 21903 | $0.771246 | 2 | 190124 |
| novu-chat-mutations | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| novu-chat-reopen | mex | Agent | yes | 31 | 98923 | 1147183 | 22177 | $0.732242 | 2 | 172850 |
| novu-chat-reopen | mex | MEX AI | | 14 | 45957 | 0 | 8852 | $0.010172 | | |
| novu-chat-reopen | baseline | Agent | yes | 32 | 102402 | 1312783 | 22188 | $0.762830 | 2 | 179011 |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| novu-chat-mutations | baseline | true | true | n/a |
| novu-chat-mutations | mex | true | true | 5147 / 1387182 |
| novu-chat-reopen | mex | true | true | 9536 / 1268314 |
| novu-chat-reopen | baseline | true | true | n/a |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 2 / 2 | 66 | 213563 | 2710772 | 49599 | $1.621451 | 4 | 481114 | $0.810726 |
| mex | 2 / 2 | 79 | 251450 | 2405858 | 52932 | $1.513660 | 4 | 362974 | $0.756830 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
