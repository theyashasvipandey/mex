# codex · guard-c02

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| node-server-383 | mex | Agent | yes | 23085 | 0 | 497484 | 2951 | $0.125428 | 2 | 125900 |
| node-server-383 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| node-server-383 | baseline | Agent | yes | 24195 | 0 | 491849 | 2834 | $0.125915 | 2 | 110344 |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| node-server-383 | mex | true | true | 4816 / 523520 |
| node-server-383 | baseline | true | true | n/a |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 1 / 1 | 24195 | 0 | 491849 | 2834 | $0.125915 | 2 | 110344 | $0.125915 |
| mex | 1 / 1 | 23085 | 0 | 497484 | 2951 | $0.125428 | 2 | 125900 | $0.125428 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
