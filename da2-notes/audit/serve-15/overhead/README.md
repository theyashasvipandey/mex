# Warm native selector timings

The alternative moves the process-rule check to read time for newly eligible matches and skips the path regular expression on strings without slashes. In this Windows microbenchmark the largest reduction was on prompt preparation. Repeated reads took slightly longer, especially in the larger fixture. These measurements exclude hook startup and existing work. They cannot establish user-visible latency.

Values are milliseconds, shown as median / 95th percentile. The original selector is pinned to SHA-256 dffaa64f… in the transfer snapshot. The private alternative is `deferred_task_read.go` with SHA-256 b58ba956… .

| Working set | Original decision and save | Alternative decision and save | Original warm repeated read | Alternative warm repeated read |
| --- | --- | --- | --- | --- |
| Hono, 44 usable of 48 notes | 7.86 / 10.96 | 2.23 / 3.83 | 0.29 / 0.42 | 0.36 / 0.72 |
| Novu, 137 usable of 142 notes | 17.81 / 23.09 | 4.03 / 6.39 | 0.33 / 0.45 | 0.42 / 0.77 |
| Synthetic mixed, 724 usable of 760 notes | 81.24 / 90.57 | 13.94 / 17.51 | 0.60 / 0.74 | 0.96 / 2.53 |

## Measurement boundaries

- The 190 archived public development notes, 20 historical read tasks and 32 paired requests were verified from `../reads/inputs` and its locked manifest. Only private copies were loaded. The native light snapshot excluded nine notes. All usable records were learned trials. The synthetic case repeats both sets four times under distinct IDs and hashes, preserving the source mix but repeating paths and claims. It is a scale probe, with more duplicate topics than a typical store.
- Each Go overlay ran serially in a warm process. One complete sweep was discarded. The direct measurement repeated each set of 26 tasks five times, or 52 tasks twice for the synthetic case. Decision and save includes prompt checks, matching, revision digest, file creation, write and atomic rename. Input parsing and snapshot loading occurred outside the timer.
- Short timings on this Windows machine included zeros. A separate cross-check used 52 samples per set, each averaging 20 bound loads and 100 passes of the extra per-note checks. The warm repeated read columns summarize the sum of those two per-sample averages. The percentiles apply to batch means. They cannot describe tail latency on a cold or single read. Direct single-read medians were 0.56 / 0.54 / 1.00 ms originally and 0.54 / 0.63 / 1.27 ms with the alternative.
- The read check uses a successful native tool view with the pinned excerpt, a warm scope classifier without a checkout index, and `normal=false` for each learned item. That exercises the additional classification on every named match. Paths become anchors only when the exact read path occurs in the request. No linked-file action occurred. These measurements exclude ordinary moments, ranking, index loading, verdict evaluation, hook process startup and host dispatch. Both versions used identical tasks. Workload repetition, system load and filesystem caching affect results. The variants ran sequentially.
- Cache sizes were 84, 177 and 764 bytes. Each file holds an eight-byte timestamp, one byte per usable record, and a 32-byte digest binding the timestamp and decisions to ordered entry IDs, levels and revision hashes. The filename depends on agent, session, project and checkout. Each fixture checked matching full/light digests, a changed record hash, a different session and expiry past 15 minutes. Every timed sample loaded a bound cache. Aggregate action and match counts agreed across the two implementations. Timing agreement or aggregate counts alone cannot verify behavior.

Run `node verify.cjs` here to check hashes and reproduce the summary from the four frozen timing files. All measurements used private Go overlays. No product source was modified.
