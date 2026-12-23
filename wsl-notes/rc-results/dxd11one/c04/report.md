# codex · guard-c04

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| hono-5189 | mex | Agent | yes | 46136 | 0 | 1279904 | 4543 | $0.265692 | 2 | 316713 |
| hono-5189 | mex | MEX AI | | 82261 | 0 | 0 | 872 | $0.008662 | | |
| hono-5189 | baseline | Agent | yes | 32327 | 0 | 382012 | 2249 | $0.125345 | 2 | 89939 |
| hono-5236 | baseline | Agent | yes | 44815 | 0 | 742064 | 7755 | $0.241386 | 2 | 228963 |
| hono-5236 | mex | Agent | yes | 60121 | 0 | 1924012 | 11694 | $0.429583 | 2 | 479153 |
| hono-5236 | mex | MEX AI | | 28185 | 0 | 0 | 330 | $0.002984 | | |
| hono-5266 | mex | Agent | yes | 60383 | 0 | 2709813 | 14348 | $0.535227 | 2 | 587062 |
| hono-5266 | mex | MEX AI | | 0 | 0 | 0 | 0 | $0.000000 | | |
| hono-5266 | baseline | Agent | yes | 53435 | 0 | 1009850 | 11910 | $0.326955 | 2 | 346687 |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| hono-5189 | mex | true | true | 10084 / 1330583 |
| hono-5189 | baseline | true | true | n/a |
| hono-5236 | baseline | true | true | n/a |
| hono-5236 | mex | true | true | 15449 / 1995827 |
| hono-5266 | mex | true | true | 29162 / 2784544 |
| hono-5266 | baseline | false | true | n/a |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 3 / 3 | 130577 | 0 | 2133926 | 21914 | $0.693687 | 6 | 665589 | $0.231229 |
| mex | 3 / 3 | 277086 | 0 | 5913729 | 31787 | $1.242149 | 6 | 1382928 | $0.414050 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
