# codex · guard-c04

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| hono-5189 | mex | Agent | yes | 43042 | 0 | 632171 | 3322 | $0.182521 | 2 | 122414 |
| hono-5189 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| hono-5189 | baseline | Agent | yes | 32179 | 0 | 459735 | 3461 | $0.144942 | 2 | 104061 |
| hono-5236 | baseline | Agent | yes | 38428 | 0 | 542622 | 7397 | $0.205088 | 2 | 201655 |
| hono-5236 | mex | Agent | yes | 40470 | 0 | 640922 | 7153 | $0.216562 | 2 | 205855 |
| hono-5236 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| hono-5266 | mex | Agent | no | 46839 | 0 | 866410 | 9524 | $0.275559 | 2 | 255599 |
| hono-5266 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| hono-5266 | baseline | Agent | yes | 52521 | 0 | 913427 | 12177 | $0.318155 | 2 | 317712 |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| hono-5189 | mex | true | true | 3976 / 678535 |
| hono-5189 | baseline | true | true | n/a |
| hono-5236 | baseline | true | true | n/a |
| hono-5236 | mex | true | true | 3740 / 688545 |
| hono-5266 | mex | false | false | 7581 / 922773 |
| hono-5266 | baseline | false | true | n/a |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 3 / 3 | 123128 | 0 | 1915784 | 23035 | $0.668184 | 6 | 623428 | $0.222728 |
| mex | 2 / 3 | 130351 | 0 | 2139503 | 19999 | $0.674642 | 6 | 583868 | $0.337321 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
