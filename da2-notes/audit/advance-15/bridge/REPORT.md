# From private publication to native read output

The 10 additional active recent decisions in the whole-narrow arm reached the native read output on both hosts. These were targeted checks on known files and subjects. They cannot establish independent usefulness, source fidelity, ordinary task recall or false-positive rates.

| Host | Complete claims after targeted reads | Negative controls showing learned entries | Event |
| --- | ---: | ---: | --- |
| Claude Code | 10 of 10 | 0 of 5 | PostToolBatch |
| Codex | 10 of 10 | 0 of 5 | PostToolUse |

The 10 targets comprise Hono cohorts 0 [0], 1 [1], 2 [0,1] and Novu cohorts 0 [1,2,4], 2 [0,2,6]. Each host saw one subject-matched request and successful read per item, against an existing file from the actual published scope. A separate unrelated file read per cohort used the same negative task within each repository. The control total therefore represents five cohort checks of two distinct prompts per host.

Each full claim appeared with its actual entry ID in the model-visible response. Native delivery logs confirmed the matching entry. No target session displayed another recent decision. The Novu ClickHouse target also displayed the pre-existing ordinary rule `mx_deep4c26e7c901623ecff62a715cd91949c5` on both hosts.

## Isolation and verification

The test used the verified native binary with SHA-256 `1a2a67765775bfab44591f8e3b3ad9791b1f625d43dc2a81d129b64247f3efb7`. It used a new home per cohort and host, ordinary and recent notes plus the record copied from publication/audit-3, and the existing matching pinned development checkout and index from the transfer fixture. Only copied record paths were redirected. Original hashes, clean Git state and private note bytes were checked. No model, network, user session, permission request to an agent, or edit ran. The host events were produced locally by the harness. All 135 included events returned successfully.

The first pass completed Hono and stopped during the first Novu cohort. A pre-read assertion expected a literal `env_id` absent from the pinned Photon source. The same prompt and file were retained, and the successful read covered 215 lines including the project name comment at line 186. The partial Novu attempt remains archived and excluded. The CSS case read 240 lines to include its subject. Other cases requested the first 180 lines.

`bridge.mjs` and `resume.mjs` preserve both harness versions. `run1` contains the final Hono traces, and `run2` the final Novu traces. `audit.json` includes prompts, paths, visible claim lines and native ledger rows. Run `node --disable-warning=ExperimentalWarning audit.mjs` to recheck this evidence locally without replaying hooks.
