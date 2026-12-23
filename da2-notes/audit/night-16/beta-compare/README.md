# Historical Beta 2 delivery comparison

This isolates the native delivery component using a common historical developer inventory. Beta 2 did not generate these notes. No source installation, fresh extraction, source validation via network, model, edit, judge or agent was run. This does not measure a user's adoption, overall learning quality, precision, repair success or latency. The six prompted scenarios are paired with matched negative controls on identical windows, not 12 independent code changes.

## Compatibility

The supplied Beta executable is d57061a4cdab515bba2afdc2e74c7e16e1fe6eb4dd61c05f22cb4711b4a2de87. Beta 2 at 0c998ca5092d7e8e403284373f8e5f429d62c6d4 accepts record schema 8. Directly presenting the development database at version 9 caused the earlier invalid all-unknown diagnostic. Do not use that result.

prepare.mjs reads Beta's src/record/schema.ts and the exact schemaVersion, newer and migrateRecord functions from its src/record/index.ts via the local Git object database. They are preserved with hash provenance and combined unchanged in migration.mts for Node v24.11.0. The historical migrateRecord function creates each fresh database through all eight migrations. The comparator does not write the schema version. The Beta hook creates its own hooks.db, version 15, through --check-stage.

restore.mjs imports a compatible projection of each private archive. Every row was checked by count and both SQL EXCEPT directions on every shared column of all 22 user tables. The only extra column in the source was jobs.wait_hold, null on all rows. The original preflight detected that migration 3 seeds background.id=1. No hook ran on that failed setup. Its private schema-only file and initial importer are retained under archive/ and restore-first.mjs. The final importer replaces only that bootstrap singleton with the original matching row. All SQLite integrity and foreign key checks pass.

The exact inventory bytes, registered checkout, checked-out parent, read window and note hashes came from the six ready.json manifests and frozen holdout. replay.mjs derives from hash-pinned exposure.mjs. It applies precisely the original three-days-after-learning snapshot age translation to 422 stored URL observations. The observation states and original times match those in the current run. Actual wall times naturally differ by process and stage delay. No validity, lease or approval was set manually. Before any session ran, all 187 per-checkout verdicts matched the fixed reference. They also match delivery/ after all hook calls, including 153 held, 20 unknown and 14 broken. These counts include repeats of one inventory in multiple checkouts. All six targeted items were held. No parent checkout, source home or original evidence was edited.

## Recorded exposure

The current run is the supplied delivery/ binary 7934d74ac3d210eef72d107ae2173cd494079f3befebe7e3eab42c5740c93ba9. A hit requires the actual target ID and its exact frozen claim on the same visible line. Cells below count positive / negative hits for each host. Negative exposure is an unwanted target display on that matched control. Target visibility alone does not establish usefulness.

| Task | Beta Claude | Beta Codex | Current Claude | Current Codex |
| --- | --- | --- | --- | --- |
| h01 | 0 / 0 | 0 / 0 | 1 / 1 | 1 / 1 |
| h02 | 1 / 1 | 0 / 0 | 1 / 0 | 1 / 0 |
| h03 | 1 / 1 | 0 / 0 | 1 / 1 | 1 / 1 |
| h04 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| h05 | 0 / 0 | 0 / 0 | 1 / 1 | 1 / 1 |
| h06 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |

Across 12 paired host-task exposures Beta showed the target on 2 positives and the same 2 negatives. The current run showed it on 8 positives and 6 negatives. The current run retained both Beta positive hits and added 6. It lost 1 Beta negative hit and added 5 others. Total learned-ID lines including recheck reminders were 15 positive / 15 negative for Beta and 32 / 24 current. Beta sent identical learned-ID lines on both roles of each host-task pair. Beta's absence of learned-ID lines on Codex and OpenTelemetry does not imply an empty startup reply. Generic setup material was present.

24 Beta sessions, 108 events, no stderr or reported hook errors and no denied, blocked, malformed or nonzero launches. All 30 rendered Beta learned-ID lines had a matching receipt. 22 were given and 8 were recheck placeholders with replaced receipts. The original results.json unrecorded array intentionally remains unaltered. It requires a given receipt and sees the same ID twice in each of those 8 reminder lines, hence 16 flags. No new given receipt is inferred from a replacement.

## Artifacts and reproduction

results.json matches the original comparator row shape. checked.json contains hashes, session-level paired observations and aggregate counts. Each hXX directory contains raw replies, errors, clocks, schemas, verdicts and input manifest hashes. verify.mjs checked the original stage file digests again, source checkout parents, target blobs, all copied Markdown hashes, verdict parity, normalized observation times, receipts and database integrity.

In an empty private sibling environment reproducing the same absolute layout, place prepare.mjs, derive.mjs, restore.mjs and verify.mjs under beta-compare/. The scripts require the archived repo tag, original manifests, supplied Beta binary and existing fixed/ and delivery/ evidence. No rerun is needed here. They refuse to overwrite prior outputs. Use a single process at a time. After stage, check all six preflight.json files before running sessions.

    node prepare.mjs
    node derive.mjs
    node replay.mjs stage
    node replay.mjs run
    node verify.mjs
