# codex · guard-c10

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| django-37274 | baseline | Agent | yes | 25237 | 0 | 512000 | 4866 | $0.150334 | 2 | 136714 |
| django-37274 | mex | Agent | yes | 27758 | 0 | 475946 | 4733 | $0.150441 | 2 | 135011 |
| django-37274 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| django-36945 | mex | Agent | yes | 39262 | 0 | 828573 | 7901 | $0.240391 | 2 | 210988 |
| django-36945 | mex | MEX AI | | 27364 | 0 | 0 | 146 | $0.002809 | | |
| django-36945 | baseline | Agent | yes | 36459 | 0 | 750979 | 6436 | $0.212376 | 2 | 173528 |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| django-37274 | baseline | true | true | n/a |
| django-37274 | mex | true | true | 3366 / 508437 |
| django-36945 | mex | true | true | 7680 / 875736 |
| django-36945 | baseline | true | true | n/a |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 2 / 2 | 61696 | 0 | 1262979 | 11302 | $0.362710 | 4 | 310242 | $0.181355 |
| mex | 2 / 2 | 94384 | 0 | 1304519 | 12780 | $0.393641 | 4 | 345999 | $0.196821 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
