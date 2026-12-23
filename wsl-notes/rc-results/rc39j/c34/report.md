# claude · guard-c34

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).
Both arms run MEX. The treatment has 1 seeded entries and the reference has 0.

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| django-36945 | mex | Agent | yes | 44 | 92898 | 1455655 | 26524 | $0.782486 | 2 | 798790 |
| django-36945 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| django-36945 | baseline | Agent | yes | 36 | 74894 | 968425 | 23402 | $0.630510 | 2 | 341720 |
| django-36945 | baseline | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| django-36945 | mex | true | true | 8626 / 1575121 |
| django-36945 | baseline | true | true | 4806 / 1066757 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 1 / 1 | 36 | 74894 | 968425 | 23402 | $0.630510 | 2 | 341720 | $0.630510 |
| mex | 1 / 1 | 44 | 92898 | 1455655 | 26524 | $0.782486 | 2 | 798790 | $0.782486 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
