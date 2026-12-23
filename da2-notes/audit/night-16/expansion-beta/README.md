# Historical Beta 2 delivery on seven more public edit pairs

The native receipt-checked input is [results.json](results.json) with SHA-256 aa2e1ec3f3aa03a2f553ac2bacb98ba74932e24405263c37e785de997d52f82f. Original ID extraction and receipt flags are preserved in [raw-results.json](raw-results.json). No visible text changed. This compares delivery on the same historical developer inventory. Beta 2 did not generate these notes. There is no direct test of independent learning, user adoption, repair quality, billing or latency here.

## Final solver input and correction

Use [the masked solver counterpart](../expansion-masked/results.json), SHA-256 7b9c67524080c5797b0644f24da3376b7835e5d3ddb30f96968faea37e665b5e. The original results.json here remains pinned as receipt-checked **native** evidence. Its recheck reminders contained an opaque ID inside the recall command. Removing trailing attribution alone left that ID in the command, so those two Claude Code prompts could not pass the existing pre-dispatch validation. The coordinator bound the corrected hashes to the original treatment sequence. This correction concerns input preparation only. It changes no native display, receipt, grade or delivery count.

The separate [offline adapter](../expansion-masked/mask.mjs) reproduces all 24 earlier masked rows exactly. It replaces only the command argument with [redacted-id] in each matching reminder. A replaced receipt in the same session is required. Trailing attribution remains available for the original client normalizer. All normalized prompt lines across the masked Beta, current and assisted arms were checked for residual note IDs.

The table lists every changed line using one-based positions in the learned body array. Only the prompt rows are solver inputs. No Codex row changed.

| Claude Code task | Intent | Body line numbers |
| --- | --- | --- |
| h09 | negative | 1, 4, 6 |
| h09 | prompt | 1, 4, 6 |
| h10 | negative | 1, 2, 4 |
| h10 | prompt | 1, 2, 3, 5 |

The seven prompt lines and six negative-control lines all remain recheck reminders. [Checked identities](../expansion-masked/checked.json) lists the old and corrected prompt digests. The h10 Beta Claude target itself was replaced on both intents despite a held preflight status. Neither reminder earned target credit. Both readers reported h09 unknown.

The current reader logged four deadline errors on h07 and one on h08. The h07 Claude positive miss coincided with this affected task. Per-task aggregate counts do not prove the cause of any individual miss. The original outcomes remain included. The zero-error statement below refers only to Beta.

The original pre-correction report remains in README.original.md with the digest recorded by evidence.json. Running report.py reproduces that original in a clean replica. Run finalize-readme.mjs after the masked counterpart exists to add this note.

## Actual display

Each cell counts the exact target on the positive request / the matched negative request. Negative hits are unwanted target exposures. The two host formats are paired views of the same tasks. Each request uses startup, prompt, pre-read, post-read and the extra Claude batch event. The matched control changes intent only. A hit requires the exact frozen target and claim on one visible line plus a given receipt. Unknown sources and recheck reminders earn no target credit.

| Task | Project | Target gate | Beta Claude | Beta Codex | Current Claude | Current Codex |
| --- | --- | --- | --- | --- | --- | --- |
| h07 | click | held | 1 / 1 | 0 / 0 | 0 / 1 | 0 / 0 |
| h08 | click | held | 1 / 1 | 0 / 0 | 1 / 1 | 1 / 1 |
| h09 | sqlfluff | unknown | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| h10 | sqlfluff | held | 0 / 0 | 0 / 0 | 1 / 1 | 1 / 1 |
| h11 | otel-python-contrib | held | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| h12 | otel-python-contrib | held | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| h13 | otel-python-contrib | held | 0 / 0 | 0 / 0 | 1 / 1 | 1 / 1 |
| **Host totals** | | | 2 / 2 | 0 / 0 | 3 / 4 | 3 / 3 |

Over 14 paired host-task views, Beta showed the target on 2 positives and 2 negatives. The current reader showed it on 6 positives and 7 negatives. Current retained 1 Beta positive hits, added 5 and lost 1. On negatives, current retained 2 Beta exposures, added 5 and removed 0. Counting all lines with learned IDs, including rechecks, Beta displayed 18 positive and 18 negative lines. Current displayed 23 and 28. Beta gave identical learned-ID text to both intents in 13/14 host-task pairs. No assessment of the relevance of unrelated lines is implied.

28 Beta sessions, 126 events, 0 event stderr streams, zero malformed, blocked, denied or failed events. All 36 Beta lines matched one receipt for the same session and entry, including 13 replacements. The original given-only check produced 26 raw ID flags. An exact recheck reminder shows its ID twice and must have a matching replaced receipt. [mask.json](mask.json) records only those removals. Neither the rendered recheck nor its receipt is promoted to substantive guidance.

## Compatibility

The [lock](../extension/locked.json) SHA-256 is ae75e2ab9343e9215aa4fa06b49e907c75bc4eb4ea2a3e0647796414a8543429. The Beta binary SHA-256 is d57061a4cdab515bba2afdc2e74c7e16e1fe6eb4dd61c05f22cb4711b4a2de87. The common comparison binary SHA-256 is 36bf340b7ba0869884b617dd4bec3e2365b4a1e7c4966c510fbde71c992bc607. No client or model was launched for the Beta comparison. Each parent, file blob, read window, source manifest, inventory file and Markdown note was checked against the staged originals.

The exact v0.9.0-beta.2 commit 0c998ca5092d7e8e403284373f8e5f429d62c6d4 supplied its own migration functions. The [provenance](provenance.json) and archive preserve the literal sources. No user_version override. A clean SQLite schema 8 received every common column with equal counts and both EXCEPT directions verified. Schema 9 added only jobs.wait_hold, null throughout. Startup used hooks schema 15 via the historical executable. The original staged homes and working trees were unchanged.

The snapshot translates 483 public URL timestamps to preserve age relative to three days after archival learning, using the pinned comparator formula. It does not change original statuses, identity, validity or leases. All 200 per-checkout statuses matched the other reader before and after the sessions, including repeats of an inventory across checkouts. Counts are {"broken": 14, "held": 166, "unknown": 20}. See target gates above. No mismatch was repaired by forcing a favorable state.

## Reproduction

Use an empty private replica of this directory layout, the original absolute inputs and the same versioned source. The native steps are write-once. Retain only the scripts build.py, finalize.py and report.py before derivation. The checked drivers are the ones ending in -full.mjs. The unsuffixed derivatives record their unadapted provenance. Require all seven matching preflight values before run. No public fetches, paid calls or setup reruns are needed.

    python -B build.py ae75e2ab9343e9215aa4fa06b49e907c75bc4eb4ea2a3e0647796414a8543429
    python -B finalize.py
    node prepare.mjs
    node replay-full.mjs stage
    node replay-full.mjs run
    node verify-full.mjs
    python -B report.py

See [checked.json](checked.json) for paired observations, [adapter-pins.json](adapter-pins.json) for native driver pins, and the individual case directories for schema proof, exact status rows, translated ages, native replies and errors.
