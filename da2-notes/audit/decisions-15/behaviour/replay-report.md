# What reached the first read

**On the two Novu coding choices affected by a supplied quote, the newer hook showed both decisions when it received the beta 2 inventory. It showed one with the newer inventory.** The analytics reminder was missing in the newer inventory. That identifies an extraction or retention opportunity, with no demonstrated need to change that particular reminder's path matching.

This follow-up was designed after the [bounded code study](report.md). It replayed Claude Code events offline against the frozen beta 2 and a7922be8 exports. There were 36 isolated session sequences of five native events each, covering two views of six tasks across three setups. No model calls or edits occurred in this replay. Each setup used a separate copy of MEX home, an offline index and a fresh check stage. The [driver](replay.mjs) checked the original home file hashes, the Git revision and clean state, and the byte identity of the learned entries before and after. All 180 process calls exited successfully with parseable output and no denial. This only checks what was visible through a successful read.

## Exact requests and masked task windows

| Primary task | Beta 2 | Beta 2 notes with a7922be8 delivery | a7922be8 |
|---|---|---|---|
| Hono detached callbacks | Shown | Shown | Missing |
| Novu invalid translation | Re-check pointer | Shown | Shown |
| Novu analytics attribution | Re-check pointer | Shown | Missing |
| Primary advice shown | 1/3 | 3/3 | 1/3 |

A pointer identified an entry without giving its advice. The old stack had both Novu entries. In this replay it omitted their actionable text before the edit. The mixed setup displayed the analytics rule conditional on the absence of a user, which also helped identify the fallback case in the adjacent callback. The second task still needed to preserve a specific signed-in user when available.

| Repo, all primary and control reads | Relevant learned lines | Other learned lines | Re-check pointers | Separate note offers |
|---|---:|---:|---:|---:|
| Novu beta 2 | 0 | 2 | 24 | 0 |
| Novu mixed | 3 | 13 | 0 | 3 |
| Novu a7922be8 | 1 | 5 | 0 | 3 |
| Hono beta 2 | 1 | 3 | 0 | 1 |
| Hono mixed | 1 | 5 | 0 | 2 |
| Hono a7922be8 | 0 | 2 | 0 | 2 |

The additional product text was often unrelated to the decision. The newest inventory displayed SDK decorator advice on all four Novu tasks even though none added an API operation. Both setups using the newer hook displayed translation advice when reading the optional branding helper. Restoring all older entries would also introduce reminders about test doubles, logging and unrelated API key endpoints. The private Hono prototype control received an irrelevant public callback warning from both stacks using old entries. These lines could be distracting, but the replay did not measure whether a model would follow them.

## Reading actual file ranges

The primary counts were unchanged when the hook saw an ordinary contiguous file range containing the actual implementation. The second view did not involve model responses. The two setups using the newer hook retained the same totals for relevant and unrelated messages. The older Novu setup emitted 4 unrelated lines and 9 re-check pointers. Two of those real-file PostToolBatch responses were empty and the branding control emitted a start-unrecorded marker. Those cases remain in the counts. The host was running other evaluations and native timing varied. This is a single exposure observation per condition and view.

[Protocol](replay-protocol.md) · [Line-by-line classification](exposure.json) · [Recount](recount-hooks.mjs)

Recount in this directory using `node recount-hooks.mjs`. The six preserved raw sequences are [Novu old](play-beta-novu/traces.json), [Novu mixed](play-hybrid-novu/traces.json), [Novu newer](play-current-novu/traces.json), [Hono old](play-beta-hono/traces.json), [Hono mixed](play-hybrid-hono/traces.json) and [Hono newer](play-current-hono/traces.json). Each contains all raw event results and the exact task request.

The supplied historical quotation and a real hook reminder are different interventions. No client in the code study received these native outputs. Adding the quote study's gains to hook visibility would overstate the evidence. The useful next behaviour test would give the client the full rendered reminder set, including any unrelated advice, on independent tasks.
