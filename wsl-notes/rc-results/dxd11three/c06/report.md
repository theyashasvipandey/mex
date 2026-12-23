# codex · guard-c06

Tokens counted from native sessions and the MEX local record. Time measured in milliseconds.
USD at list prices (saved-session-reference-2026-11-16, 2026-11-16).

| Task | Arm | Usage | Accepted | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| node-server-417 | mex | Agent | yes | 28216 | 0 | 419497 | 5397 | $0.152352 | 2 | 186731 |
| node-server-417 | mex | MEX AI | | 22317 | 0 | 0 | 359 | $0.002411 | | |
| node-server-412 | mex | Agent | yes | 30191 | 0 | 571553 | 6126 | $0.178797 | 2 | 214945 |
| node-server-412 | mex | MEX AI | | 28947 | 0 | 38968 | 1903 | $0.004236 | | |
| node-server-428 | mex | Agent | yes | 23377 | 0 | 249064 | 2355 | $0.095210 | 2 | 87818 |
| node-server-428 | mex | MEX AI | | 10004 | 0 | 0 | 114 | $0.001057 | | |

| Task | Arm | First pass | Final pass | Estimated carried hook tokens / raw |
|---|---|---|---|---|
| node-server-417 | mex | true | true | 3304 / 453110 |
| node-server-412 | mex | true | true | 6967 / 607870 |
| node-server-428 | mex | true | true | 5007 / 274796 |

| Chain | Accepted / tasks | Uncached input | Cache write | Cache read | Output | List-price USD | Turns | Wall ms | USD per accepted |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 0 / 0 | 0 | 0 | 0 | 0 | $0.000000 | 0 | 0 | n/a |
| mex | 3 / 3 | 143052 | 0 | 1279082 | 16254 | $0.434064 | 6 | 489494 | $0.144688 |

MEX setup AI outside chain totals: 0 uncached input, 0 cache write, 0 cache read, 0 output, $0.000000.
