# What the learner could have known

The cutoff was 23 May 2026 UTC, exclusive. [Offline probe](prior.py) verifies the three development pins and the SHA-256 identities of the learned entries actually used by the trace. It reads only pre-cutoff observations with forgotten entries excluded and local Git objects at the pins. [Results](prior.json) contain source locations, observation IDs, hashes, search terms and counts. Run `python -B audit/behavior/prior.py` in the da2 directory. No search here establishes an exhaustive negative. The keyword search was designed after reviewing these development outcomes.

| Case | Pin | Saved observations | Entries in trace input | Entry IDs found in observations | Learned lines delivered |
|---|---|---:|---:|---:|---:|
| OpenSandbox 2152 | f4a000d6 | 0 | 34 | 0 | 1 |
| InsForge 1971 | dbc0f637 | 235 | 45 | 29 | 2 |
| OTel Python contrib 4864 | a3413997 | 429 | 96 | 53 | 3 |

## OpenSandbox

The strongest prior was an implemented design linked in the supplied index. [OSEP-0009](https://github.com/opensandbox-group/OpenSandbox/blob/f4a000d68917e64ce6394134c4935189deabca6c/oseps/0009-auto-renew-sandbox-on-ingress-access.md#L139-L154) requires sandbox-specific opt-in for automatic renewal on ingress. A missing key disables renewal. The [renewal controller](https://github.com/opensandbox-group/OpenSandbox/blob/f4a000d68917e64ce6394134c4935189deabca6c/server/opensandbox_server/integrations/renew_intent/controller.py#L72-L74) implements that condition. This is a close precedent for wake-on-access. It cannot establish the exact wake policy. The design and implementation are two parts of a single precedent.

The trace input preserves a general backward-compatibility checklist and a rule about using pseudocode. Only the latter reached the first read. No specific wake or safe replay rule was located. The local OpenSandbox learning database held no observations. The older v4 export accounts for 32 of 34 entry IDs. It is therefore impossible to assign the absence of such a rule to a particular learning step from this database. A future controlled check could test whether retrieving closely related implemented designs gives useful, source-linked examples before drafting a new proposal.

## InsForge

The pinned tree has only `docs/introduction.mdx` among introduction pages and no tracked pages under `docs/es`, `docs/zh` or `docs/zh-Hant`. Searching tracked nonbinary files found no `agents.insforge.dev` reference. Two matching observations came from PR 428 about translated READMEs. Neither establishes an MDX synchronization rule or partner ownership. A frozen learner has no demonstrated basis here to infer those later requirements.

The trace shows a concrete quality problem. [CONTRIBUTING.md lines 26–27](https://github.com/InsForge/InsForge/blob/dbc0f6377284d873ac0aaa276821c3e4fc74bdff/CONTRIBUTING.md#L26-L27) list two directories. The functions directory description became a repository-wide rule delivered on a documentation read. A second line gave generic testing instructions. A useful correction is to keep directory descriptions available as path facts and require evidence of an action before treating them as instructions. The replay also records a Spanish introduction read immediately before the English one. Checking currently present same-name locale siblings at read time could surface a question about synchronizing them. The pilot omitted that earlier file, so the six misses cannot support a stronger causal claim.

## OpenTelemetry Python contrib

Two saved review-thread observations concern temporary TODOs. PR 4280 discusses unfinished code and PR 4181 discusses a test requirement. Both were unstated as rules, had unknown responses and had no linked entry. Three [reminders in system metrics](https://github.com/open-telemetry/opentelemetry-python-contrib/blob/a341399765f8781ba5293f9ce4a24d77845c8c87/instrumentation/opentelemetry-instrumentation-system-metrics/src/opentelemetry/instrumentation/system_metrics/__init__.py#L986-L1017) concern one removal after a specified version. Counting these repetitions as independent examples would exaggerate support. No scoped logging requirement for removal before stable was located.

The three delivered lines were repository-wide and concerned exception propagation, type annotation syntax and location of new integrations. A general reminder about documenting temporary code would need edit-level evidence that a compatibility branch exists. This pilot stopped at the first read and cannot establish a failure of that later check.

## Interpretation

The data supports reducing irrelevant advice and investigating current-file relationships and nearby precedents. It does not show a repeatable, previously extracted and correctly scoped rule that the delivery engine simply missed across these five criteria. No product changes were made in this investigation.
