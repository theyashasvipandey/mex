# codex · guard-c04

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| hono-5189 | mex | Agent | yes | 40967 | 0 | 1024541 | 8856 | $0.272948 | 2 | 264713 |
| hono-5189 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| hono-5189 | baseline | Agent | yes | 31484 | 0 | 545642 | 6529 | $0.182822 | 2 | 176432 |
| hono-5236 | baseline | Agent | yes | 29051 | 0 | 558189 | 5167 | $0.165591 | 2 | 155396 |
| hono-5236 | mex | Agent | yes | 90950 | 0 | 2128774 | 6784 | $0.462617 | 2 | 237088 |
| hono-5236 | mex | MEX AI | | 9004 | 0 | 23808 | 783 | $0.001530 | | |
| hono-5266 | mex | Agent | yes | 56907 | 0 | 1400741 | 11788 | $0.371768 | 2 | 344673 |
| hono-5266 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| hono-5266 | baseline | Agent | yes | 44446 | 0 | 1391957 | 11346 | $0.341548 | 2 | 314812 |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| hono-5189 | mex | true | true | 6048 / 1074364 |
| hono-5189 | baseline | true | true | n/a |
| hono-5236 | baseline | true | true | n/a |
| hono-5236 | mex | true | true | 11438 / 2226508 |
| hono-5266 | mex | true | true | 11121 / 1469436 |
| hono-5266 | baseline | true | true | n/a |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 3 / 3 | 104981 | 0 | 2495788 | 23042 | $0.689961 | 6 | 646640 | $0.229987 |
| mex | 3 / 3 | 197828 | 0 | 4577864 | 28211 | $1.108864 | 6 | 846474 | $0.369621 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
