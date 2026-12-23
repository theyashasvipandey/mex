# codex · guard-c23

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).
Both arms run MEX. The treatment has 1 seeded entries and the reference has 1.

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| django-36945 | baseline | Agent | yes | 35734 | 0 | 745074 | 7230 | $0.218275 | 2 | 203255 |
| django-36945 | baseline | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| django-36945 | mex | Agent | yes | 39492 | 0 | 658228 | 8154 | $0.226347 | 2 | 213000 |
| django-36945 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| django-36945 | baseline | true | true | 7101 / 788038 |
| django-36945 | mex | true | true | 5340 / 705874 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 1 / 1 | 35734 | 0 | 745074 | 7230 | $0.218275 | 2 | 203255 | $0.218275 |
| mex | 1 / 1 | 39492 | 0 | 658228 | 8154 | $0.226347 | 2 | 213000 | $0.226347 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
