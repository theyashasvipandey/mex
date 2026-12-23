# Offline live-evaluation plan

**Status** — no agent sessions, no grading, $0 spent. The output is a proposed design. It cannot authorize or start any run. The scripts take no credentials and have no launcher. No production profile or answer key is needed.

From the da2 directory, using Node with its built-in test runner and no additional packages

```powershell
node audit/live/plan.mjs
node --test audit/live/live.test.mjs
```

The first command prints the checked-in example `plan.json`. It reads only `ra/tasks.json`, rejects a changed SHA-256, and emits metadata, hashes and proposed pairings. The input digest covers the title, body and linked issues array. Pin the exact rendered prompt separately before any future run. Tests additionally read the two old runner sources as text. All canary evidence and price examples are synthetic.

## What the experiment would measure

The v5 draw under `sel/RULES-v5.md` and `ra/RUN.md` has 17 main tasks and six harm controls. Distroless had only two eligible main tasks, so the original two-arm plan would have 46 sessions and one blind verdict per session. It specifies Claude Code with Sonnet 5.5, 40 turns and 25 minutes per session, plus an Opus 5.5 medium grader. The expanded comparison below needs its own protocol. Keep the original draw and artifacts unchanged.

| Proposed arm | Treatment |
| --- | --- |
| alone | Original repo instructions and tools, no MEX or competitor |
| defaults | Same instructions plus the current MEX install and standing defaults, with learned material removed |
| learned | Same install and defaults plus eligible, unmodified learned material |
| competitor | Comparable native install instead of MEX, only on prequalified repositories |

Compare learned against alone for total effect, learned against defaults for the incremental effect of learning, and defaults against alone for package effect without learning. Match the competitor only on the eligible subset. Each task gets adjacent, independent sessions in a deterministic rotation per repo. Run any other host, including Codex, as a separate experiment with its own native installation and canary. The two proposed independent grading families are Claude and Codex.

| Source of existing support, counting a task once | Main | Harm |
| --- | ---: | ---: |
| Defaults only | 9 | 0 |
| Learned only | 4 | 0 |
| Both | 4 | 0 |
| No covered objection | 0 | 6 |

These are the union of the original graders' support labels. They measure prior coverage. They cannot establish that the agent received or acted on any item. Preserve each grader's labels separately, including two Jint disagreements, and flag the SQLFluff 181 overlap with repository instructions. Only eight tasks have any learned support. The two Distroless main tasks depend on a lease that expired on June 19, 2026 according to `ra/RUN.md`. Keep expired items in the denominator and record actual availability. Never extend a lease or move the production clock. Any historic replay needs its own labelled experiment.

## Costs and comparator scenarios

The three-arm design requires 69 sessions, 138 verdicts and at most 2,760 host turns or 1,725 serial host minutes. The four-arm ceiling is 92 sessions, 184 verdicts and 2,300 serial host minutes. Grading, setup, canaries and retries take additional time. Prices and quota headroom remain unknown. The optional input below is an arithmetic test only.

```powershell
$scenario = @{quote=@{sessionCents=100; claudeGradeCents=4; codexGradeCents=6; fixedCents=10; capCents=7600}} | ConvertTo-Json -Compress
node audit/live/plan.mjs --scenario $scenario
```

All figures are nonnegative whole US cents. The hypothetical cost is the number of sessions times the sum of the three unit amounts, plus the fixed amount. This example yields $76 for the core design, $101.30 at the ceiling. Include preparation, canaries and any retry allowance in the fixed amount. Require explicit live authorization, a real pricing or quota estimate, a hard stop, pinned host and grading models, effort levels, tool budgets and an approved protocol before spending anything.

The optional `comparator` object maps repo names to six booleans and a 64-character lowercase hexadecimal `evidenceDigest` as shown in `live.test.mjs`. Require the same host, input/base, tools/time caps and history cutoff, a clean native installation and measured context. Include every task of an eligible repo, including harm controls. No evidence excludes that repo from the competitor comparison. The planner checks format only. An independent reviewer must verify the referenced evidence and freeze the subset before observing outcomes.

## Isolation requirements for a future runner

1. The December 13 local canary recorded in `STATE.md` found that empty Claude setting sources suppressed project instructions. For Claude Code validate `--setting-sources project` in an isolated workspace outside TEMP. Vet project settings first. Project hooks can stack with hooks in the explicit session settings. Remove all project hooks in disposable copies consistently and supply one verified native hook set through a single explicit settings file in each MEX arm. Keep original repo instructions readable. Do not rely on bare mode or a settings string alone.
2. Pin CLI, native hook, source snapshot, installation, store and rendered prompt digests. Use disposable homes and profiles with isolated authentication and an environment allowlist. Prevent access to personal memory, plugins, unrelated MCP servers, other arms, keys, grading materials and the plan itself. Restrict filesystem and network at the sandbox boundary. Shell command deny lists alone leave access to the host. Expose only the base and history reachable through it. Avoid shared Git object stores, later refs, remote fetch fallback and links to outside state.
3. The old setup copies state with symlinks, adds extra notes and extends recent leases to 2099. It also permits profile discovery and environment inheritance. Replace those behaviors before using the harness. Freeze one eligible store per repo, disable background learning and verify an otherwise matched defaults store after removing learned files, team and personal entries, brief, recall, index, caches and history that could reintroduce learned material. Verify index and staging readiness, checkout registration and actual item exposure. Never mutate the source store.
4. Use a separate one-read canary with a known eligible item to validate each arm on the pinned host. `isolationGaps` checks normalized evidence, including observed event counts, a single matched hook sequence, no pending receipts, and a visible learned item before editing only in the learned canary. The expected counts are specific to that controlled fixture. Require a real trace and verify event semantics before adoption. A passing synthetic test says nothing about a live installation.
5. Capture the diff from a clean post-install baseline including new files. Verify cleanup and restoration. Keep the plan's deterministic IDs and arm mapping private. Assign fresh secret random verdict IDs before grading, remove arm metadata and supply only the full diff and rubric to each blind grader. Keep failed, empty, timed-out, late and missing outcomes in the ledger. Report paired wins, losses and ties, disagreements, harm, stale or wrong guidance, delivery timing, tokens, latency and cost per repo and stratum. Treat the small, previously examined v5 sample as exploratory.
