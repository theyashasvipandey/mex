# codex · guard-c10

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| django-37274 | baseline | Agent | yes | 26334 | 0 | 518379 | 5346 | $0.157966 | 2 | 152389 |
| django-37274 | mex | Agent | yes | 31873 | 0 | 616329 | 7087 | $0.196249 | 2 | 191175 |
| django-37274 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| django-36945 | mex | Agent | yes | 49918 | 0 | 934514 | 8505 | $0.278337 | 2 | 235335 |
| django-36945 | mex | MEX AI | | 27361 | 0 | 0 | 118 | $0.002795 | | |
| django-36945 | baseline | Agent | yes | 38005 | 0 | 880635 | 8942 | $0.253494 | 2 | 233472 |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| django-37274 | baseline | true | true | n/a |
| django-37274 | mex | true | true | 4503 / 655289 |
| django-36945 | mex | true | true | 7401 / 992937 |
| django-36945 | baseline | true | true | n/a |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 2 / 2 | 64339 | 0 | 1399014 | 14288 | $0.411459 | 4 | 385861 | $0.205730 |
| mex | 2 / 2 | 109152 | 0 | 1550843 | 15710 | $0.477381 | 4 | 426510 | $0.238691 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
