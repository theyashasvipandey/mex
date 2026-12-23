# claude · guard-c24

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).
Both arms run MEX. The treatment has 1 seeded entries and the reference has 0.

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| hono-5236 | baseline | Agent | yes | 26 | 50023 | 414365 | 8351 | to confirm | 2 | 179720 |
| hono-5236 | baseline | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| hono-5236 | mex | Agent | yes | 26 | 40297 | 427310 | 8309 | to confirm | 2 | 245776 |
| hono-5236 | mex | MEX AI | | 8 | 10810 | 4020 | 5011 | $0.003898 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| hono-5236 | baseline | true | true | 3282 / 472765 |
| hono-5236 | mex | true | true | 2936 / 475942 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 1 / 1 | 26 | 50023 | 414365 | 8351 | to confirm | 2 | 179720 | to confirm |
| mex | 1 / 1 | 34 | 51107 | 431330 | 13320 | to confirm | 2 | 245776 | to confirm |

List prices to confirm for claude-sonnet-5-6.

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
