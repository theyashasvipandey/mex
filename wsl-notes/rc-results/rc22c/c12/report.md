# codex · guard-c12

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).
Both arms run MEX. The treatment has 1 seeded entries and the reference has 0.

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| hono-5189 | mex | Agent | yes | 50899 | 0 | 2595117 | 13676 | $0.498070 | 2 | 479118 |
| hono-5189 | mex | MEX AI | | 8992 | 0 | 23808 | 815 | $0.001545 | | |
| hono-5189 | baseline | Agent | yes | 56780 | 0 | 1781404 | 9479 | $0.386490 | 2 | 385778 |
| hono-5189 | baseline | MEX AI | | 3323 | 0 | 7936 | 319 | $0.000571 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| hono-5189 | mex | true | true | 12312 / 2659692 |
| hono-5189 | baseline | true | true | 8424 / 1847663 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 1 / 1 | 60103 | 0 | 1789340 | 9798 | $0.387062 | 2 | 385778 | $0.387062 |
| mex | 1 / 1 | 59891 | 0 | 2618925 | 14491 | $0.499614 | 2 | 479118 | $0.499614 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
