# claude · guard-c26

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).
Both arms run MEX. The treatment has 1 seeded entries and the reference has 0.

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| node-server-412 | mex | Agent | yes | 22 | 31943 | 282133 | 5246 | $0.208489 | 2 | 142816 |
| node-server-412 | mex | MEX AI | | 6 | 21865 | 0 | 3821 | $0.004644 | | |
| node-server-412 | baseline | Agent | yes | 20 | 34552 | 305961 | 6407 | $0.232914 | 2 | 163384 |
| node-server-412 | baseline | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| node-server-412 | mex | true | true | 4313 / 319344 |
| node-server-412 | baseline | true | true | 3456 / 346940 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 1 / 1 | 20 | 34552 | 305961 | 6407 | $0.232914 | 2 | 163384 | $0.232914 |
| mex | 1 / 1 | 28 | 53808 | 282133 | 9067 | $0.213134 | 2 | 142816 | $0.213134 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
