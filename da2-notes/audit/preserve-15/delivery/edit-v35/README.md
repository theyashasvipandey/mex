# Hono client rule from PR 4611

This separate first-edit diagnostic uses the verified Hono v35 development inventory, native hook, original default permissions and pinned file `src/client/types.ts`. Each case starts with a separate clean local Git checkout, a new isolated record home and previously unseen synthetic session ID. All 48 Markdown notes match the verified inventory byte for byte. No model runs and no edit is applied. These cases do not change the earlier task scores.

A synthetic Claude Code start, prompt and standard read sequence precede the proposed edit at line 68. The exact violation uses the historical fixture's original mapped-type line. The positive control uses the real local `MethodNameAll` alias, defined from `METHOD_NAME_ALL_LOWERCASE` in the read file. The last case changes only the quote style. No case invoked a compiler or claimed to validate the complete transformed TypeScript program.

| PreToolUse input | Native response |
|---|---|
| `Exclude<M, '$all'>` from the fixture | Denied with PR, note ID, matching literal and the stored `ExpandAllMethod` example |
| Same edit again in that session with a distinct tool ID | Empty response |
| `Exclude<M, MethodNameAll>` in a fresh session | Empty response |
| `Exclude<M, "$all">` in a fresh session | Empty response |

The native ledger for the matching case has a `given` row followed by `control`, both at the `bump` moment. The fresh controls have no rows for the target note. An empty response means the hook supplied no permission decision. This is evidence of one literal trigger and one retry. The semantically equivalent double-quoted expression received no intervention.

The raw JSONL files retain exact payloads and replies. The prior read plans in each inputs manifest are checked only to verify the frozen checkout. The actual calls for this probe are those in the corresponding raw JSONL. Run `python -B verify.py` in this directory to recheck all three cases against `evidence.json`, native receipts, the verified note hashes and pinned source bytes. The capture script refuses to overwrite these runs.

