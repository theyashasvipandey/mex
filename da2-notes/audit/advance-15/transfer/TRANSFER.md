# Independent public development replay

This private directory holds the matched-prompt transfer study. Preserve the binary and task identities, original raw events and any negative outcomes.

## Freeze

The locked manifest SHA-256 is `6a5cb9f236e41e6d20fe36fa5e25627a1f2a893b6172ae9ee2e816feb6fb09e4`. Revalidate it with `python -B freeze-transfer.py`. Each of the 12 decisions uses a distinct public review instruction accepted independently by two earlier source reviewers. The four Hono and eight Novu targets exclude all old read paths, rendered or nominated rules and source PRs from the earlier transfer traces, including all previous task roles and control cases. None has a structural or literal enforcement trigger.

Each prompt pair uses the same repository, native input sequence, tool and file bytes. Session identifiers differ. Only UserPromptSubmit contains the raw task. The read is capped at the first 180 lines and 13,500 UTF-16 code units. The adapter payloads are simulated against the production native binary. No real editor or coding agent carries out the task.

Each decision has a later public first-parent change on the same file, with source date, commit, parent blob, resulting blob and patch fingerprint in the manifest. Those changes motivated manually written tasks. A matching commit does not prove the prompts were asked by a maintainer, nor that every change directly addressed the rule. This is transfer to additional tasks in two known projects. The later edits predate the pinned checkout and do not provide a future temporal split.

## Offline measurement

The local scripts expect the earlier private audit and its immutable indexed inputs in place. All writes are isolated to the transfer directory. The production hook receives a separate home per project, host and binary. The prior input homes are copied without any prior delivery ledger and reverified before and after each trial. Git uses local protocols only.

1. Run `python -B run-transfer.py baseline` for the earlier optimized binary.
2. For the frozen implementation, place its binary in the parent directory and use `python -B run-transfer.py TAG NAME.exe SHA256` with a new output tag. Completed evidence is verified and reused.
3. Run `python -B audit-transfer.py TAG` to recheck normalized cards, actual visible lines, delivery receipts, controls and per-host results. Both hosts are evaluated separately on the same questions. Do not duplicate the sample size.
4. The signed-in reviewer driver requires prior authorization. Local planning uses `node blind-transfer.mjs plan TAG targets`. It deduplicates all displayed learned text across builds and hosts. Grade the actual advice including noise and pointers. Unshown target bodies supplement the pool only to check all paired labels. Never credit a silent rule. After authorized review, `node blind-transfer.mjs score TAG targets` and `python -B report-transfer.py TAG` verify the original receipts and write the assessment. Do not rerun reviewers on successful or malformed grades.

Each binary sees 238 hook events. There are 24 read questions on both hosts, plus two distinct Hono edit controls per host. A positive hit requires actual target advice. A clean pair needs a hit plus no target ID on the negative. Unrelated extra instructions and pointers count in the rendered pool. Strict direct success requires visible instruction text, active status, two passing source grades and two passing current relevance grades.

## Independent artifact and edit check

The artifact oracle compares actual Hono package exports before and after the v5 migration and in the pinned head. An export complies with the new rule if it contains exactly types and default targets, the declaration sits beside the JavaScript target and the old declaration subtree is absent. Applying the v5 criterion to the older v4 shape is an intentional comparison. It does not classify that release as faulty.

To exercise the live edit path without touching a source file, the script adds a synthetic alias in memory only, once with the real earlier mapping and once with the approved mapping. The exact original values are preserved. Claude Code gets Edit. Codex gets apply_patch. Both start with the same prompt, source bytes and read. Permission handling, model-visible warnings, withheld items, and abstention are captured independently. These checks do not establish a change in coding-agent behavior.
