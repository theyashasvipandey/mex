# claude · guard-c09

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| django-37274 | mex | Agent | yes | 24 | 47418 | 441956 | 10649 | $0.340406 | 2 | 377915 |
| django-37274 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| django-37274 | baseline | Agent | yes | 28 | 42423 | 372014 | 4643 | $0.253379 | 2 | 82206 |
| django-36945 | baseline | Agent | yes | 34 | 78778 | 986038 | 22312 | $0.636904 | 2 | 217080 |
| django-36945 | mex | Agent | yes | 32 | 70460 | 870208 | 22903 | $0.597955 | 2 | 687093 |
| django-36945 | mex | MEX AI | | 8 | 51087 | 0 | 3115 | $0.007944 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| django-37274 | mex | true | true | 2244 / 500047 |
| django-37274 | baseline | true | true | n/a |
| django-36945 | baseline | true | true | n/a |
| django-36945 | mex | true | true | 5280 / 963603 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 2 / 2 | 62 | 121201 | 1358052 | 26955 | $0.890283 | 4 | 299286 | $0.445142 |
| mex | 2 / 2 | 64 | 168965 | 1312164 | 36667 | $0.946305 | 4 | 1065008 | $0.473152 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
