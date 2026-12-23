# Private transfer replay

This folder contains new historical read windows for the current folder-rule selector. Exclude this folder from selector development until the candidate executable is fixed and hashed.

## Provenance and labels

The frozen input manifest is locked.json with SHA-256 4aa28795a955ad3f8d24d4cb2f28a68abaa20cdff5c5ebd062b72811f3a1fc14. It records eight different positive and negative question pairs, eight files and eight later changes, including two repositories. Each case uses a distinct unmodified folder-scoped public review note with matching full and concise wording. Both earlier source graders approved the note and its quote. None were promoted for this replay. All ten numbered supporting PR merges have a verified ancestor relationship to the first parent of the motivating commit, and dates strictly before that commit. The evidence and proofs are in the pair records.

The English tasks were written and judged locally before any baseline launch. These are new questions about later changes, with an adjacent question on the same file or one that already assumes a decision is resolved. They are not recorded user conversations. Some later changes preserve an existing choice during a refactor. The historical patch supports why the question could arise. It does not establish its author's intent. The positive and negative arms have identical tool calls and bytes on each host except session identifiers. Only UserPromptSubmit receives the prompt text.

Seven files are from Novu and one is from Hono. Those were the two available verified indexed snapshots. The exact paths and questions had not been used in the paired and ordinary read corpora checked by lock.py. The manifest target had been nominated on a different package, so the audit also reports the seven previously untargeted decisions separately. No other target had been previously nominated in the checked read corpora. Eligibility was purposive and the near misses were deliberately difficult. The design does not estimate ordinary request frequency or transfer to unrelated repositories.

## Input fidelity

The native executable receives the entire unmodified Git blob from the parent immediately preceding each later change. Every file fits into the first 250 lines with no truncation. On disk these are distinct blobs from the indexed checkout head. The earlier checkout and graph stay fixed to preserve project identity and the ordinary note inventory, so this is a historical read payload replay on today's project context, not a reconstruction of the past checkout. Extra notes visible to the selector may postdate a question. verify.py reports that explicitly for incidental lines. Several pre-change windows already demonstrate the pattern, as noted for each case.

Every session is new and has a fresh transcript. One isolated indexed home serves each project/host combination per executable. The scripts check source hashes, inventories, startup markers, diagnostics, response statuses and delivery records. No prompts or grades were passed to any client model or network service. The simulated shell reads are not executed.

## Reproducibility

Run from C:/mex-test-tmp/da2/audit/outcome-16/transfer. Use Node 24 and Python 3 with assertions enabled. A new candidate must exist under outcome-16, with a safe relative path and a verified hash.

```powershell
python -B lock.py
python -B transfer.py baseline
python -B verify.py baseline
python -B transfer.py candidate binary.exe SHA256
python -B verify.py candidate
```

The two baseline commands reuse and verify completed evidence. A different executable or partial run needs its own tag. No raw files are replaced. The baseline is impact-15/current.exe with SHA-256 f621a3f65bd73b0393cb5d935bab9571a86d49961df480ed9d7ef4c04d5492f9.

## Reading the result

Count the 16 questions once. There are 80 native events for Claude Code and 64 for Codex. A full hit requires the exact preassigned instruction, complete and visible on its positive. An abbreviated pointer alone earns no credit. A false alarm counts any target exposure on the negative. A clean pair requires a full positive and no target on the negative. Clean-all also requires that the entire negative has no learned advice. Off-target lines and later sources are reported separately. A displayed line cannot prove improved coding behavior.

The files scored-claude-code.json and scored-codex.json contain renderings, decision reasons and per-event fields. independent.json checks complete target text, historical evidence dates for incidental lines, receipt totals, the new-target subset and host ordering separately. Treat each host as a view of the same questions.
