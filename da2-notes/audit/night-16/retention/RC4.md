# RC4 selector retention, 16 December 2026

An independent check of the archived [RC4 observations](rc4.json) and [RC3 observations](rc3.json) found **identical eligible notes in identical order on all 336 reads**. This is a comparison of saved Go overlay results before packing and ledger writes. It does not measure final delivery or task outcomes.

- Both hosts had 163 ordinary task reads, 85 of them with candidates and 96 candidate occurrences each. Ten more mechanics reads across hosts had one candidate in total. All 193 occurrences and their order were identical to RC3.
- The read-active and archived-vector verification flags held for all 336 rows. The read-prefix flag remained true on 276 and false on 60, with zero transitions. Both hosts still agreed on eligible sets for all 163 ordinary requests.
- Compared with the earlier historical selector, 92 of the 94 previously visible lines per host were still eligible, including all 29 jointly judged useful and all 17 other labeled hits. Two unrelated Novu transfer lines dropped and a Vitest instruction became eligible, exactly as in [RC3](RC3.md). Earlier visible lines, all eligible candidates and actual delivered advice are distinct measures. Some eligible items never fit the final response.

The [RC4 comparison](rc4-comparison.json) and [RC3 comparison](rc3-comparison.json) differ only in their focus-byte counts. Relative to the historical baseline these changed from 50 to 54 across both hosts. The same two earlier Novu prompts each changed one focus byte on both hosts. Neither affected note was historically visible or eligible in RC3 or RC4 on that read.

| Earlier request | Focus index, zero-based | Note | RC3 to RC4 |
|---|---|---|---|
| 65083e2a01bf4e91 | 135 | mx_deepfb4374ceb4cd392fbbc06b6eadc63c4c | 1 to 0 |
| d0758732ca559162 | 46 | mx_deep5ff01b328833e173a6a6943fcd2426f2 | 0 to 1 |

## Provenance

[RC4 hashes](rc4-hashes.json) SHA-256 `b5df36e8b6aa309195edc34ec275e8be8879d4019f1f612229c15a6670297cb9`. RC4 comparison SHA-256 `136035e8b27cb2ffad548257f06ebebcefef5e9d730fbd16d9c4c55408621fd5`. The saved [RC4 test log](rc4.log) records 10.669 seconds for the Go overlay. The three hashes printed at its start identify the historical baseline as checked by [baseline.py](baseline.py). The selector under test is pinned separately in the RC4 hashes. The only selector source change since RC3 is [task_read.go](rc4-task_read.go) at `67c221caadd1b39d693723d78f61a2591b9708798630c19d2a7a124111ca246b`.

The [read-only check](../legacy-check/rc4/retention.py) verified both runs' source, fixture and result hashes, including the saved RC3 and RC4 selector files, the shared shell parser and live checkout source digests at verification time. Run `python -B ../legacy-check/rc4/retention.py` from this directory while those sources and original trace caches remain available. A checkout that has subsequently changed will fail the live-source guard. No hook was launched by this check.
