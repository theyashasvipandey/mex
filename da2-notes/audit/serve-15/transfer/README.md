# Transfer check on five conditional review drafts

Each host produced the same outcome on every case. With a typed request, the candidate delivered four of the five relevant rules, up from two. Both versions showed two rules on unrelated work in the same file. No rule appeared during startup or on the typed prompt itself. Every delivery matched the complete stored claim and had one full anchor-touch receipt.

| Request followed by a successful read | v35 relevant | Candidate relevant | v35 near miss | Candidate near miss |
| --- | --- | --- | --- | --- |
| InsForge #573 and #885, frontend confirmation | Silent | Delivered | Silent | Silent |
| InsForge #1313, function code validation | Silent | Delivered | Silent | Silent |
| InsForge #755, normal deletion of a secret | Silent | Silent | Silent | Silent |
| InsForge #1214, redirect allowlist | Delivered | Delivered | Delivered | Delivered |
| Paparazzi #2203, plugin test structure | Delivered | Delivered | Delivered | Delivered |

The remaining false positives came from editing how a redirect allowlist is stored and cleaning up generated Gradle fixture files. The secret deletion case stayed silent even on a direct request. Without a typed request, both builds delivered the last two rules on both excerpts and stayed silent for the other three pairs.

## Scope and limits

These are selected matcher diagnostics on four InsForge drafts and one Paparazzi draft. The Paparazzi pair showed no gain. Both hosts used the same tasks, so each count has five opportunities. The two hosts do not provide ten independent tasks. No model was called, no live session was observed, and no real publication or task outcome is implied.

All five active v35 drafts were approved for support and actionability by both controlled reviewers. The frontend draft had two exact source alignments. The other four had specific quotes only. The fixture copied the draft body, claim and scope verbatim. A synthetic held policy check in an isolated personal review trial let each rule reach the real native delivery code. Each simulated read used an unchanged excerpt of an open source file. The frontend snapshot predates a directory move and is an ancestor of the pinned development checkout. All other excerpts came from the pinned public checkout revisions. Each pair used the same path, with one excerpt about the condition and another about nearby work.

The challenge was locked before inspecting the selector implementation. The typed tasks were locked separately before any measurement. Both builds used identical inputs. The plain build restored the verified v35 moments file by SHA-256, the controller and speed bump from the pinned commit, and the recorded v35 entry files. The candidate used a snapshot of the frozen working tree. Private Go overlays left the product checkout untouched. Each arm ran 40 isolated fixtures across two hosts, two modes and ten excerpts.

Run `node verify.cjs` from this folder for a read-only check of both arm manifests, the locked cases, controlled judgments, captured contexts and delivery receipts. The results are in `result.json`, with the raw per-fixture output in `plain.raw.log` and `candidate.raw.log`.
