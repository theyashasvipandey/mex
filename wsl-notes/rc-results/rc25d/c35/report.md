# codex · guard-c35

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).
Both arms run MEX. The treatment has 1 seeded entries and the reference has 0.

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| django-36945 | baseline | Agent | yes | 41183 | 0 | 746719 | 8726 | $0.244298 | 2 | 230402 |
| django-36945 | baseline | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| django-36945 | mex | Agent | yes | 38333 | 0 | 860679 | 8434 | $0.247074 | 2 | 228891 |
| django-36945 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| django-36945 | baseline | true | true | 5874 / 796628 |
| django-36945 | mex | true | true | 6942 / 907446 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 1 / 1 | 41183 | 0 | 746719 | 8726 | $0.244298 | 2 | 230402 | $0.244298 |
| mex | 1 / 1 | 38333 | 0 | 860679 | 8434 | $0.247074 | 2 | 228891 | $0.247074 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
