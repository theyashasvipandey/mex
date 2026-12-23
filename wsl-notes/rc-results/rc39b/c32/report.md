# claude · guard-c32

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).
Both arms run MEX. The treatment has 1 seeded entries and the reference has 0.

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| django-37274 | baseline | Agent | yes | 32 | 54530 | 668065 | 12208 | $0.407071 | 2 | 130250 |
| django-37274 | baseline | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| django-37274 | mex | Agent | yes | 36 | 59260 | 820719 | 12528 | $0.444464 | 2 | 457629 |
| django-37274 | mex | MEX AI | | 6 | 10240 | 0 | 3412 | $0.002987 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| django-37274 | baseline | true | true | 2992 / 734835 |
| django-37274 | mex | true | true | 3366 / 892543 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 1 / 1 | 32 | 54530 | 668065 | 12208 | $0.407071 | 2 | 130250 | $0.407071 |
| mex | 1 / 1 | 42 | 69500 | 820719 | 15940 | $0.447451 | 2 | 457629 | $0.447451 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
