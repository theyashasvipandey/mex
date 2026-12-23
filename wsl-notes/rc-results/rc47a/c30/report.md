# claude · guard-c30

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).
Both arms run MEX. The treatment has 1 seeded entries and the reference has 0.

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| novu-chat-reopen | mex | Agent | yes | 24 | 91133 | 771115 | 20189 | to confirm | 2 | 166136 |
| novu-chat-reopen | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| novu-chat-reopen | baseline | Agent | yes | 32 | 104704 | 1262050 | 22592 | to confirm | 2 | 200528 |
| novu-chat-reopen | baseline | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| novu-chat-reopen | mex | true | true | 4832 / 882461 |
| novu-chat-reopen | baseline | true | true | 6716 / 1389378 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 1 / 1 | 32 | 104704 | 1262050 | 22592 | to confirm | 2 | 200528 | to confirm |
| mex | 1 / 1 | 24 | 91133 | 771115 | 20189 | to confirm | 2 | 166136 | to confirm |

List prices to confirm for claude-sonnet-5-6.

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
