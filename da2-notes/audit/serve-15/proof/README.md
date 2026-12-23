# Hono PR 4611 · isolated edit replay

This development check replays one proven advisory from the public Hono checkout pinned at aa9467bcdbb4fc82e2b94c12d6d7cf2692c432d6. The reference capture lives under `../../preserve-15/delivery/edit-v35`. The same 48 Markdown notes, CLI, file, prompt, read sequence and old and new edit bytes were verified. The candidate capture uses `hook-b.exe`, SHA-256 `68c3e72cd9c03e3d878b1fc3915ae5c4fac5cbf4fa63c37e9a6816405ace0e08`. The earlier standalone `hook-a` diagnostic was excluded from the comparison.

Each case uses an isolated local checkout, a fresh record home, a synthetic Claude Code session and default permission settings. There were no model calls or live sessions. The proposed edits were never applied. The permission result and SQLite delivery ledger agree.

| Proposed replacement | Reference first edit | Candidate first edit | Candidate retry | Candidate target ledger |
| --- | --- | --- | --- | --- |
| Original single-quoted literal | Denied | Denied | Allowed | given, control |
| Same reviewed line with double quotes | Allowed | Denied | Allowed | given, control |
| Local MethodNameAll alias | Allowed | Allowed | No retry | Empty |

Allowed means the hook returned no permission decision. The candidate named the expression exactly as proposed and showed the pinned fix in each denial. The controls cover one historical example. They do not measure recognition of arbitrary equivalent code, task success or overall recall.

The new check is deliberately narrow. It requires an active learned review rule, a single literal anti-pattern in an exact JS or TS file, the verified before and after regions, a matching stored fix and a zero-count baseline for the unchanged current file. A one-line Edit or patch must reverse the actual fixed line, with the other quote delimiter on a simple static key. Missing proof, alternate accepted forms, ambiguous sites, files over 64 KiB and changes to the pinned bytes opt out of this additional check. Existing exact triggers still run independently. This is a pre-edit check with a current checkout available. Historical match simulation and post-edit attribution retain their existing literal matcher.

Run `python -B verify.py` here for a read-only recheck of `evidence.json` against the three `hook-b` subfolders, note hashes, native hook binary and raw events. The verifier requires the original local development artifacts. The capture script refuses to overwrite existing runs.

The focused Go tests ran with `go test ./delivery -count=1 -run 'Test(ReviewedEdit|SpeedBump|WouldFire|RuleEdit)'` from the native module. They passed for both TypeScript generics and JavaScript calls. Controls include changed data, comments, templates, existing accepted spellings, unproven notes, ambiguous edits and stale baselines.
