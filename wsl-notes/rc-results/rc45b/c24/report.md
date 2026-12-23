# claude · guard-c24

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).
Both arms run MEX. The treatment has 1 seeded entries and the reference has 0.

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| hono-5236 | baseline | Agent | yes | 28 | 39086 | 359467 | 5638 | $0.248727 | 2 | 111620 |
| hono-5236 | baseline | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| hono-5236 | mex | Agent | yes | 14 | 24968 | 160402 | 4148 | $0.157420 | 2 | 48639 |
| hono-5236 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| hono-5236 | baseline | true | true | 3128 / 404219 |
| hono-5236 | mex | false | true | 1512 / 189532 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 1 / 1 | 28 | 39086 | 359467 | 5638 | $0.248727 | 2 | 111620 | $0.248727 |
| mex | 1 / 1 | 14 | 24968 | 160402 | 4148 | $0.157420 | 2 | 48639 | $0.157420 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
