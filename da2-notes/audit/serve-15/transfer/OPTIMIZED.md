# Optimized selector replay

The frozen optimized source differs from the prior candidate only in `task_read.go` and `task_read_test.go`. The selector SHA-256 b58ba956640c1420a4950f2fc5e9ec07de6f154fe76264244fecce44b7404893 matches the faster alternative in `../overhead`.

All 40 cases from the unchanged challenge and intent files ran once on the optimized overlay. The first byte comparison detected fresh block identifiers on all 20 deliveries. A second check compared the same logs, allowing only the initial 24-hex-digit MEX block ID header to vary. All advice text, empty replies, stages and captured ledger fields matched. The typed comparison still gives four relevant hits and two false positives per host, each out of five cases. The ordinary read control still gives two hits and two false positives.

The untouched prior comparison is in `result.json`. The new per-host summary is `optimized.result.json`. The captured output is `optimized.raw.log`. With the frozen source still checked out, run `node optimized-verify.cjs verify optimized` here to check the logged comparison without executing more tests.
