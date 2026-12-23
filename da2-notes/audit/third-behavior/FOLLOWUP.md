# Filtered Devicon follow-up

This repeats the single-color and multicolor Devicon tasks after a rule review. Keep only rule IDs explicitly retained by both reviewers. Preserve the recorded message header, order, complete text and IDs of kept lines. Remove the entire after-read block when the intersection is empty. The other prompt bytes are identical. An empty subset is the original base prompt, and an unchanged subset is the original MEX prompt.

[follow.py](follow.py) expects the operator to supply the results of each review. It validates IDs, reconstructs source and task hashes from the local pin and saved trace, then prepares blinded prompt strings. It makes no model calls. The generator sees only the string in each prompt field. Keep both reviewer lists in the private manifest. If they disagree, any additional distinct prompt goes into reviewer-batch.json. Score the intersection as primary and all other subsets separately. Reuse exact duplicates, flag them and exclude them from fresh attempt counts.

Use a new short lowercase run tag for a different collection. The reviewer inputs accept comma-separated full IDs or their four-character suffixes in any order. Use `none` for an empty list. Unrecognized or duplicate IDs fail.

```powershell
python -B audit/third-behavior/follow-tests.py
python -B audit/third-behavior/follow.py prepare --run g38 --claude a5b9 --codex a5b9
```

Collect exactly one receipt per prompt and model family using the existing high-effort, tool-free runner in audit/round2. Use the same model IDs and system prompt as the original. Keep receipts in the standard round2 directory. Then run the original edit verifier through the follow-up scorer and independently check the results.

```powershell
python -B audit/third-behavior/follow.py score --run g38
node audit/third-behavior/follow-verify.mjs g38
```

If additional reviewer batches are collected, add `--include-reviewers` to both scoring and verification commands. The full report goes to a separate results-reviewers.json. Existing manifests and reports must match exactly on reruns.

## G38 outcome

Both supplied lists retained only a5b9. There were no disagreements and four fresh high-effort responses. All patches applied to the full development manifest and passed both the original Python checks and an independent Node reconstruction. Each filtered single-color result was byte-identical to the matching generator's earlier base repair. Both filtered multicolor results were byte-identical to the respective original MEX repairs.

| Generator | Case | Base | Original MEX | Trail init | Filtered MEX |
|---|---|---|---|---|---|
| Claude Opus 5.5 | Apex, single color | Pass | Fail | Pass | Pass |
| GPT-6.2-sol | Apex, single color | Pass | Fail | Pass | Pass |
| Claude Opus 5.5 | Angular Material, multicolor | Pass | Pass | Pass | Pass |
| GPT-6.2-sol | Angular Material, multicolor | Pass | Pass | Pass | Pass |

The filtered context recovered the observed Apex failure in this run and preserved the multicolor outcome. It tied base and Trail on these two known cases. The follow-up used a filtered archived message, one attempt per family and case, and review inputs reconstructed from preserved primary quotations. It cannot establish a broad improvement, causal attribution to one dropped line, or delivery by the current native host.

See the [manifest](followups/g38/manifest.json), [results and patches](followups/g38/results.json), [source limitations](devicon-provenance.json) and [original results](RESULTS.md).
