# codex · guard-c33

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).
Both arms run MEX. The treatment has 1 seeded entries and the reference has 0.

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| django-37274 | mex | Agent | yes | 28586 | 0 | 442561 | 5505 | $0.156478 | 2 | 151033 |
| django-37274 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| django-37274 | baseline | Agent | yes | 29915 | 0 | 572561 | 5564 | $0.172726 | 2 | 160095 |
| django-37274 | baseline | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| django-37274 | mex | true | true | 3512 / 476652 |
| django-37274 | baseline | true | true | 3927 / 608040 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 1 / 1 | 29915 | 0 | 572561 | 5564 | $0.172726 | 2 | 160095 | $0.172726 |
| mex | 1 / 1 | 28586 | 0 | 442561 | 5505 | $0.156478 | 2 | 151033 | $0.156478 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
