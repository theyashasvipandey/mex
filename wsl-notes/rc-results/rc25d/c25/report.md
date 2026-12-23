# codex · guard-c25

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).
Both arms run MEX. The treatment has 1 seeded entries and the reference has 0.

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| hono-5236 | mex | Agent | yes | 48663 | 0 | 1937543 | 6498 | $0.356060 | 2 | 255321 |
| hono-5236 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| hono-5236 | baseline | Agent | yes | 46191 | 0 | 1616147 | 6987 | $0.323867 | 2 | 265032 |
| hono-5236 | baseline | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| hono-5236 | mex | true | true | 9936 / 1992704 |
| hono-5236 | baseline | true | true | 9288 / 1669325 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 1 / 1 | 46191 | 0 | 1616147 | 6987 | $0.323867 | 2 | 265032 | $0.323867 |
| mex | 1 / 1 | 48663 | 0 | 1937543 | 6498 | $0.356060 | 2 | 255321 | $0.356060 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
