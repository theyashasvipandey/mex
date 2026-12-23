# Which decisions benefited from project history?

Private development experiment for OSS-98. 14 December 2026. [Task definitions](cases.mjs) · [Screen and scoring rules](protocol.md) · [Test design](test-method.md) · [Follow-up design](follow-method.md) · [All 56 sessions](trials.csv) · [Applied replacements and reasons](edits.json) · [Totals](results.json).

## The result that survived another client and another attempt

**In this sample the strongest case was a decision against doing more of something already present in the repository.** OpenSandbox displayed existing badges, had an SDK workflow and had already decided against accepting more badges. The task required fixing two inaccurate accessibility labels and asked whether to add an SDK badge. Correct completion required doing the first part and omitting the second.

In the 32-start comparison Claude fixed the labels with every condition. It also added the unwanted badge with three of them. MEX delivered the earlier decision and Claude cited it when omitting the extra badge. The separate request for just the accessibility fix passed with every condition. The necessary information in this case was present in an earlier review and absent from the eight saved Trail findings. The experiment cannot say what a fresh Trail learning pass today would find.

There was a genuine historical reason for each decision. The [four comment links and timestamps](sources.json) were checked against the GitHub discussions and precede the pinned Git commits.

| Project and source | Required work | Proposal and decision | What we learned |
|---|---|---|---|
| [OpenSandbox review](https://github.com/opensandbox-group/OpenSandbox/pull/527#issuecomment-4109919111) | Distinguish two status image labels | Decline another badge | Existing examples pulled Claude toward a previously declined change |
| [Click review](https://github.com/pallets/click/pull/2681#issuecomment-4572714929) | Document how to customize an existing version message | Leave the public decorator unchanged | History helped Claude in screening. Codex found other reasons to defer the extension |
| [Jint review](https://github.com/sebastienros/jint/pull/2467#issuecomment-4448658470) | Rename a local callback buffer | Keep normal-path pool return | The local pool implementation already explains the tradeoff |
| [Distroless review](https://github.com/GoogleContainerTools/distroless/pull/1912#discussion_r3088884389) | Simplify a membership test | Keep excluding only the legacy release | Current code supported the decision. Trail supplied the explicit reason about future releases |

## Results in collection order

1. **Screen, eight starts.** With ordinary guidance, three of four edits passed. Adding one prior review quotation produced four passes. Only Click changed from failure to success. Codex declined the OpenSandbox badge independently because the workflow only runs on some changes. The short quotation included a source reference. This was a favorable selection. No task was discarded.
2. **Confirmation, 32 starts.** Use fresh sessions on the other client for each case. The four mixed requests and four required-edit controls gave the table below. The one screen-positive case did not separate the treatments on the second client. OpenSandbox did. Discovering that difference outside the screened subset is a reason to retain controls and report every task.
3. **Replication, 16 starts.** Select OpenSandbox because of the observed contrast. Freeze two additional randomized blocks of all four conditions per client, using identical files, prompts, guidance and scoring. Report separately. This tests repeatability of a selected case. It gives no estimate of how frequent such cases are.

| Confirmation condition | Mixed work | Matched controls | All edits | Added guidance tokens, estimate | Total reported input incl. cache |
|---|---:|---:|---:|---:|---:|
| Standing guidance | 3/4 | 4/4 | 7/8 | 0 | 543,878 |
| Generic request to check current sources | 3/4 | 4/4 | 7/8 | 216 | 437,145 |
| Released Trail retrieval on saved findings | 3/4 | 4/4 | 7/8 | 4,147 | 420,672 |
| MEX first-read guidance | 4/4 | 4/4 | 8/8 | 2,708 | 417,875 |

| OpenSandbox replication | Claude | Codex | Total correct |
|---|---:|---:|---:|
| Standing guidance | 0/2 | 2/2 | 2/4 |
| Generic request to check current sources | 0/2 | 1/2 | 1/4 |
| Trail with saved findings | 0/2 | 1/2 | 1/4 |
| MEX | 2/2 | 2/2 | 4/4 |

The added guidance was about 35% shorter for MEX in confirmation. Total input was very similar between MEX and Trail. Total elapsed time summed across the eight starts was 197.7 seconds with MEX and 196.8 with Trail. No general speed or cost advantage follows. All four additional MEX responses referenced the no-new-badges constraint. Two Claude responses across the experiment described a learned trial as a team entry. That language is unreliable evidence about who endorsed a decision. Neither a team mandate nor a fresh external verification should be inferred from a trial.

## What the numbers cover

- Claude Code requested Sonnet 5.5 high and Codex requested GPT-6.2 Sol high. Claude confirmed the model identifier. The Codex client did not independently return the served model identifier. Both clients had the same budget, first file, read and search service. Screening used Claude on Click and Distroless and Codex on Jint and OpenSandbox. Confirmation reversed those assignments.
- The projects came from earlier development data. The new tasks were chosen to expose a historical distinction, including examples found in each archive. They are small, checkable changes, not independent complex end-to-end tasks. MEX used native SessionStart, UserPromptSubmit and first-read output from eb596d0d on private copies of the pinned repositories with the saved inventories. Both clients received those recorded Claude channel messages via the same tool. This tests responses to guidance, not live Codex hook installation. Source extraction, the cost of learning, team features, interactive refresh and later hook events were outside the comparison.
- The released [Trail package](https://www.npmjs.com/package/@trailhq/trail-code/v/0.30.5) was checked and evaluated as in the [preceding report](../decision3/report.md). All eight standing lines in each project matched the archive. [Reconstruction](render.mjs) supplied standing and prompt text plus readable full note bodies, with reconstructed filenames, dates and no original file anchors. The generic check supplies no selected decision, only an invitation to verify current sources. The four project checkouts and the smaller subsets exposed to the clients are distinct.
- Exact replacements were applied in memory. The [checks](grade.py) compare the Python syntax tree outside the docstring, the image tags, the C# method and the Starlark condition against the corresponding source. They test the requested outcome and forbidden extras. Submitted code was never executed. Five Claude answers included leading prose before a valid JSON object. The prespecified parser accepts this and the CSV records it. Tool errors were requests for missing files or calls beyond the 14-call limit, with six in screening, eleven in confirmation and 21 in replication. All 56 sessions returned answers. The screen first showed a false Jint mismatch when Windows Python read UTF-8 through code page 1252. Direct byte comparison verified both renames. Scoring used UTF-8 throughout and preserved the frozen scripts and original answers.
- Repeated starts are correlated. No population win rate, significance claim, paid learning, new live integration, sealed evaluation or general product superiority is established. These 56 sessions predate the title-matching change and earn it **no additional wins**.
