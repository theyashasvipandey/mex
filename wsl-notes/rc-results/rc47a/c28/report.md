# claude · guard-c28

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).
Both arms run MEX. The treatment has 1 seeded entries and the reference has 0.

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| novu-chat-mutations | baseline | Agent | yes | 36 | 96943 | 1314358 | 19603 | to confirm | 2 | 343058 |
| novu-chat-mutations | baseline | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| novu-chat-mutations | mex | Agent | yes | 26 | 99877 | 904693 | 20196 | to confirm | 2 | 272565 |
| novu-chat-mutations | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| novu-chat-mutations | baseline | true | true | 3820 / 1430940 |
| novu-chat-mutations | mex | true | true | 3674 / 1024792 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 1 / 1 | 36 | 96943 | 1314358 | 19603 | to confirm | 2 | 343058 | to confirm |
| mex | 1 / 1 | 26 | 99877 | 904693 | 20196 | to confirm | 2 | 272565 | to confirm |

List prices to confirm for claude-sonnet-5-6.

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
