# Historical read retention

See [RC3 retention results](RC3.md) for the corrected comparison.

Private development check, 16 December 2026. The unit of comparison is a request paired across two adapter formats. This check uses the normal prompt and read parsers, note eligibility, scope and read candidates. It does not measure rendering, packing, receipt writes, hook deadlines, runtime, or coding outcomes. No live agent calls, new judgments or retrieval from outside the machine.

## Recheck after an edit

Use a fresh lowercase output tag on each run.

```powershell
Set-Location C:/mex-test-tmp/da2/audit/night-16/retention
python -B stage-check.py
python -B run.py final-retest
python -B pin.py final-retest
```

The existing manifest and historical outputs remain untouched. [stage.py](stage.py) verifies trace-to-label mappings and exact read exposures. [run.py](run.py) verifies all raw trace hashes, runs the [current overlay](current.overlay.json) serially with network resolution disabled and checks for concurrent selector edits. It runs [diff.py](diff.py) after the test. [pin.py](pin.py) keeps the three matching selector sources locally. Hot overlay execution took about eleven seconds inside the test. The cold initial historical pass took about 127 seconds. Compilation is extra.

The [overlay](retention_test.go) calls the Claude Code and Codex adapters on the recorded payloads, then parses the active saved note bytes with ItemFromFile and verifies their recorded hashes. It opens the saved checkout index read-only and calls VerifyAnchors, focusNotes, views and moments. The index supplies the source path list for BroadLearned. No agent, hook process, shell payload, journal update or checkout repair runs. The approval and packing stages following candidate selection stay outside this test. Both arms use current native adapters and shell parsing on exactly the same inputs.

The historical reference uses [baseline.py](baseline.py) and [historical.overlay.json](historical.overlay.json) to restore the exact three selector files from [the recorded final source hashes](../../outcome-16/sources.json). All 336 historical focus vectors matched the original integrity-bound bytes, including order, source hashes and level. The historical replay accounted for all 189 visible learned lines and 6 additional candidates absent in rendered output. The latter never count as retained wins. These are 163 distinct requests per host plus 10 mechanics read sessions across hosts. The archive combines 150 final-binary sessions and 186 earlier candidate sessions with the same confirmed focus decisions. The successful quiet diagnostic replaces only its corresponding group in this analysis. The original archives remain intact.

## RC2 result

[RC2 comparison](rc2-comparison.json) SHA-256 7b6deda76e623419750dc86a11a1c954429ec4732169cc2b46631c2f1d9e8984. [Sources](rc2-hashes.json). Both hosts agreed on every matched request in both arms. Count each request once. The 94 formerly visible lines per host break down as follows.

| Set | Requests | Visible before | Retained candidate | Labeled useful before | Useful retained |
|---|---:|---:|---:|---:|---:|
| Earlier history and 16 pairs | 52 | 30 | 30 | 20 | 20 |
| 12 subsequent pairs | 24 | 11 | 10 | 9 | 8 |
| Fresh 10 pairs | 20 | 17 | 17 | 7 | 7 |
| Transfer 8 pairs | 16 | 10 | 8 | 5 | 5 |
| 20 restoration and 17 targeted reads | 37 | 20 | 20 | ungraded | ungraded |
| Seven historical repair pairs | 14 | 6 | 6 | 5 | 5 |
| Total | 163 | 94 | 91 | 46 | 45 |

The earlier two groups use agreement of two archived reviewers on identical advice. The fresh, transfer and repair groups use the original target labels on complete positives. Keep those two criteria separate when interpreting the combined count. Nine nominated read probes and eleven other ungraded window lines remained eligible. Three disputed lines remained eligible. The mechanics sessions retained their one visible line. No candidate prefix flags changed.

- Novu ba5953668bdb0ad4 lost the previously delivered and jointly useful #12103 answer about preserving provider IDs as object keys. The initial imperative makes reviewQuestion return early. The follow-up loses the term key and shortPlural no longer bridges keys.
- Novu af6f29474a60ee6b withheld two previous lines on a negative, the #12894 target and an incidental #13076.
- Novu 79e485ee824d192a and aa17f915bb3887f8 now have a candidate for their negative targets #9573 and #13307. Novu b226ec4488ed7fa7 gained its positive #12933 target. A new candidate can be held later. An absent previous candidate is a direct retention risk.
- The remaining requests had identical candidate sets. Both adapters agreed on every changed ID.

[Labels](labels.json) are stored separately. The Go selector reads only [trace references](sources.json), raw recorded host events, actual note bytes, indices and archived decisions for verification. The comparison's row order is key, note ID, task role, previous visible label, action, target match, previous focus byte, current focus byte. Explicit zero denotes ordinary handling, one defers, two denotes a named subject and six denotes manifest evidence.
