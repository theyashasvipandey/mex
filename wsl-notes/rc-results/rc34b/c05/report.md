# claude · guard-c05

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| node-server-417 | mex | Agent | yes | 22 | 31612 | 290953 | 3922 | $0.194807 | 2 | 144790 |
| node-server-417 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| node-server-417 | baseline | Agent | yes | 12 | 31665 | 151239 | 2799 | $0.169798 | 2 | 91207 |
| node-server-412 | baseline | Agent | yes | 20 | 33390 | 343973 | 6020 | $0.228197 | 2 | 149453 |
| node-server-412 | mex | Agent | yes | 20 | 28115 | 258595 | 4428 | $0.182640 | 2 | 103477 |
| node-server-412 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| node-server-428 | mex | Agent | yes | 16 | 35146 | 271011 | 2695 | $0.194667 | 2 | 64157 |
| node-server-428 | mex | MEX AI | | 6 | 21713 | 0 | 3034 | $0.004232 | | |
| node-server-428 | baseline | Agent | yes | 16 | 36910 | 280769 | 4242 | $0.218169 | 2 | 65834 |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| node-server-417 | mex | true | true | 2628 / 326509 |
| node-server-417 | baseline | true | true | n/a |
| node-server-412 | baseline | true | true | n/a |
| node-server-412 | mex | true | true | 2426 / 291158 |
| node-server-428 | mex | true | true | unavailable |
| node-server-428 | baseline | true | true | n/a |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 3 / 3 | 48 | 101965 | 775981 | 13061 | $0.616164 | 6 | 306494 | $0.205388 |
| mex | 3 / 3 | 64 | 116586 | 820559 | 14079 | $0.576346 | 6 | 312424 | $0.192115 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
