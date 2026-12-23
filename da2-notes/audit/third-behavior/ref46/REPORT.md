# Native read and paired edit check

**Eight new responses, eight applied patches.** Both model families repaired the single-color case after filtering. Both retained the correct multicolor result. The original four-line block led both to choose a virtual alias as the font asset for Apex. The filtered block kept the one-shape, one-color guidance. Both generators then chose the existing physical original SVG.

| Generator | Pinned edit | Original message | Filtered message |
|---|---|---|---|
| Claude Opus 5.5 | Apex | [Fail](patches/1b29ed658cf69c57.diff) | [Pass](patches/16212eff3bb4c718.diff) |
| GPT-6.2-sol | Apex | [Fail](patches/521957e13a01e2bb.diff) | [Pass](patches/609af5af0e958438.diff) |
| Claude Opus 5.5 | Angular Material | [Pass](patches/5a52d9c881ae2a60.diff) | [Pass](patches/897230d60937befc.diff) |
| GPT-6.2-sol | Angular Material | [Pass](patches/d93ed5cab69f853c.diff) | [Pass](patches/2dc2701464e13dac.diff) |

## Inputs

The [refill plan](../../third/refill.json) selects Devicon PR 2659 first. The two reviewers returned the same exclusion set. The saved Claude-labelled directory represents that common set. It does not indicate which generator receives it. Both the [original](../../practice/ref46-original/2659-candidate/trace.json) and [filtered](../../practice/ref46-claude/2659-candidate/trace.json) traces record revision `23caaf960044b2d28591a243fe14115a8781523f`, the same CLI and native hook, and the same PR base and head. The [manifest](manifest.json) records exact hashes.

In each trace the fifth event, sequence 4, was the first read of devicon.json, before editing. The trace matched the separate call log. The only visible channel on that call was the recorded PostToolBatch additionalContext. Its raw JSON, decoded text and channel text agree. There was no replacement advice in the filtered read. Excluding only the envelope's hash, the original message is byte-identical to the earlier four-line treatment and the filtered message to the earlier a5b9-only treatment.

Both new sessions had the same 15 standing defaults. Two additional lines address compatibility and pull-request descriptions. Given that change, the [four new prompts](batch.json) include all current defaults and the actual after-read message, including its envelope. The original public repair tasks and base files are unchanged. Earlier user prompts, later replies and review labels were excluded. Both families generated new responses at high effort.

## Verification and limits

[Results](results.json) bind all eight responses to the new prompts, system text, model ID and effort. The original verifier applied the exact JSON replacements to masked full copies of the pre-cutoff catalog and independently reapplied every unified diff. A separate Node verifier reconstructed each full file and patch, checked asset eligibility against pinned SVGs and verified all four paired outcomes. No generated code or upstream build was run.

All eight final files matched the corresponding earlier outputs byte for byte. Six response texts were identical and two used different JSON edits that resolved to the same files. The eight new fingerprints differed from their earlier references. These observations replicate the two known development cases. They cannot establish general performance or a lead over Trail. The edit prompts use a native message recorded in PR 2659 and two constructed edits based on pin `7330accd`. They do not measure autonomous edits to that PR, a live interactive host, or separate native Codex delivery. No base or Trail arm was rerun with these new standing defaults.

Run the following offline from the da2 directory. The scripts check existing artifacts and fail if their contents change.

```powershell
python -B audit/third-behavior/refill.py prepare
python -B audit/third-behavior/refill.py score
node audit/third-behavior/refill-verify.mjs
```

Batch SHA-256 is `332ed811929961cf05c2c7f3bc4deb9de0c7a1142b7ced57664da124cbc2d2d7`. Results SHA-256 is `afce339d97a83182e9d400794d4524f5d43a76e0846d4a7bc5ea0da055f1fe5f`.
