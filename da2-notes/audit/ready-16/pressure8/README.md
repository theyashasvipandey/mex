# Four-block native timing diagnostic

Ran exactly four serial blocks with --delivery-trace and unchanged deadlines. There were no hook errors, denials, malformed responses, missing startup receipts or deadline failures in 144 events across 32 sessions. Earlier failed sessions remain in their original evidence sets. This diagnostic could not reproduce those deadlines or establish their cause.

| Block | Build | Case order |
| --- | --- | --- |
| b1 | RC7 | h10 then h12 |
| b2 | preview8 | h10 then h12 |
| b3 | preview8 | h12 then h10 |
| b4 | RC7 | h12 then h10 |

Each case used a fresh private home and the original staging, same snapshot, eligible dates, session IDs and events. Each case ran Claude Code negative, Claude Code positive, Codex negative, Codex positive. The comparator validates verdicts and request payloads against the frozen RC7 run after removing the private transcript directory. It normalizes only random 24-hex receipt markers in raw replies. It checks ordered ledger rows for entry, epoch, moment, form, tokens, action, content hash, surface and lane.

## Results

Both builds delivered the h10 target throughout and missed the h12 target throughout. Positive replies and ledger rows matched RC7 on both hosts, with 20 learned lines per build across eight sessions. The h12 off-target reminder remained. All eight preview negative read replies changed as forecast, suppressing 12 learned lines in total. The remaining h10 mined fact kept its content hash and absorbed the 8-token marker allowance as first item. No other ledger differences appeared.

| Median and maximum, ms | RC7 | preview8 |
| --- | --- | --- |
| 8-phase transaction sum | 8.668 / 111.307 | 8.917 / 136.491 |
| Commit span | 3.443 / 105.022 | 3.737 / 128.477 |
| Lock span | 0 / 2.517 | 0 / 1.087 |
| Prompt snapshot load | 10.426 / 156.235 | 12.496 / 145.887 |
| Prompt hook-delivery to hook-reply | 55.284 / 212.816 | 56.655 / 208.542 |

Two of 92 transactions exceeded 25 ms. RC7 b4 h10 Codex positive SessionStart took 111.3 ms, including 105.0 ms in commit. Preview b2 h12 Claude Code positive PostToolBatch took 136.5 ms, including 128.5 ms in commit. The lock spans were 0 and 0.56 ms at trace resolution. RC7 had 48 transactions and preview8 had 44. The four omitted transactions were h12 negative reads with no remaining advice.

Pairing b1 with b2 and b4 with b3 by case, host and role, the median preview-minus-RC7 delivery-to-reply change was -3.06 ms for negative prompts and -0.28 ms for positive prompts. For effective reads it was -86.67 ms for negatives and +5.60 ms for positives. The positive read range was -95.53 to +126.84 ms. This small traced sample cannot certify a performance improvement or exclude regressions.

## Interpretation and offline verification

Hook marks are cumulative. Subtracting hook-delivery from hook-reply includes downstream work such as levers, rendering and database close. Prompt inspection in native/delivery/controller.go occurs before the separately bounded write contexts in native/record/delivery.go and native/record/levers.go. Neither prompt inspection nor levers have a dedicated timing span here. The transaction sum includes prep and cleanup outside the 250 ms writer clock. Commit includes confirmation and bookkeeping. A recorded zero can reflect timer resolution. The two observed spikes concentrate in commit on different builds, but neither exceeded its deadline. These data do not identify selector work as the cause of earlier writer failures.

Offline verification only uses python -B compare.py with retained hooks.db, event logs and the RC7 baseline. No native execution is needed for readback. Only fixture hooks.db files were kept as persistent databases. Largest block footprint observed before cleanup was 145,934,067 bytes and total retained evidence was approximately 4.5 MB. plan.json and finish.json pin inputs and outputs.

- RC7 SHA-256 0a0e1a579534d18df6076b6108b9a92066acc55505fc4969a37737eee0d33ae3
- preview8 SHA-256 65564bdccb704501731258fb531b2c7b6ac5bba2f257030fac11514a63063cd2
- finish.json SHA-256 7ceee6b2e46c39d26406988f54e6f00e5c3ed0a10c426ffe0d09139d09baa711
- comparison.json SHA-256 cb0cea33a08af1c764f4f415fc33f2a6a3e369c0b03830964d9e1aca5f2286a0
