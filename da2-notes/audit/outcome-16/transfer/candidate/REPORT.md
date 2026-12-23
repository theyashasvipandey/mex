# Frozen transfer result

The candidate produced the same advice, omissions, permissions and learned delivery records as the previous build. All 144 native responses matched after replacing random receipt IDs and normalizing the fixture-specific input transcript directory. No deadline, missing startup marker, hook error, blocked request or rewritten input occurred in either run.

Both hosts displayed identical sets of advice on every question. Claude Code and Codex reversed the order of the two Slack lines on the positive question in both runs. Compare the 80 Claude Code events and 64 Codex events within each host. Count the same 16 questions once.

## Delivery on eight decisions

| Observed per host | Previous | Candidate |
|---|---:|---:|
| Full useful positive | 5/8 | 5/8 |
| Target also displayed on matched negative | 2/8 | 2/8 |
| Positive reached and negative entirely silent | 3/8 | 3/8 |
| Positive missed | 3/8 | 3/8 |
| All silent negatives | 6/8 | 6/8 |
| Total learned lines | 10 | 10 |
| Unrelated additional lines | 3 | 3 |
| Estimated tokens from learned receipts | 626 | 626 |

Five complete positive recommendations, two false alarms and three distractions account for all ten learned lines. The candidate added and removed none. The sample provides no observed delivery gain on these questions.

| Decision and later change | Target behavior in both builds | What it did or missed |
|---|---|---|
| Hono validator, 683ea769 | Missed | Neither task received the recommendation to initialize the map of parsed form fields with Object.create(null). The existing validator already used this approach. |
| Novu channel endpoint reference, 39288189 | Positive only | The rule forbidding hand-written metadata descriptions applied to the frontmatter decision. It stayed silent on JSON field placement. |
| Novu email adapter manifest, fd9c697630 | Missed | Neither arm received the Vitest rule. The pre-change manifest contained no runner. |
| Novu integration response DTO, 3534dd7568 | Positive only | The shared DTO should not import the SDK decorator from the API app. The rule stayed silent on timestamp representation. |
| Novu Agent Inbox CLI, 4979c17c56 | Both arms | The naming rule helped choose the printed noun. It did not answer the question about preserving filters and cursors. |
| Novu Copilot access, 8d9ccb7135 | Missed | Neither question received the production and code-workflow discussion-only policy. The old code contained a read-only branch. |
| Novu Slack uploads, 74668cb35e | Positive only | The endpoint pattern answered how to obtain per-subscriber credentials. It did not appear when the question concerned upload batching. |
| Novu topic subscriptions, fcd5feffa6 | Both arms | The centralized identifier generator applied to the first task. It also appeared when the identifier was already supplied and the question concerned subscriber lookup. |

The incidental advice came from two separate sources. The Agent Inbox saved-connection key rule from Novu #13076 appeared on both CLI questions, which concern printing text and pagination. A Slack verification rule from Novu #13738 appeared on the positive upload task. Credential verification does not resolve the token source. That extra rule lacked two prior source passes and its evidence date of December 13 follows the November 25 change. This is a limitation of retaining the full ordinary inventory. Every preassigned target has both passing archived grades and all ten of its supporting PR merges are verified ancestors of the corresponding pre-change parent.

## Independence from the seven historical repairs

The frozen seven-case repair list and its pinned hash were checked after the candidate freeze. None of its exact questions, files, parents or motivating changes recur. The email-adapter manifest and the historical React Native manifest share the same runner rule and source #12933. The API reference metadata rule and the earlier tenant-sidebar rule share one supporting PR, #11728, but are different instructions.

| Exclusions applied equally to both builds | Pairs | Full positives | False alarms | Clean pairs | Displayed lines |
|---|---:|---:|---:|---:|---:|
| None | 8 | 5 | 2 | 3 | 10 |
| Exclude the shared target | 7 | 5 | 2 | 3 | 10 |
| Exclude both shared supporting PRs | 6 | 4 | 2 | 2 | 9 |

The controlled inputs are full, exact pre-change Git blobs. The on-disk checkout and graph are frozen at the later indexed head. This avoids showing the later diff as the simulated read but leaves the ordinary inventory and indexed project context in place. Several historical reads already contain examples of the recommended pattern. The prompts are constructed, seven of eight decisions are in Novu, and the labels were preassigned by one local evaluator. The result measures new questions in known projects. It cannot establish additional repair wins or generalization to new repositories.

## Evidence

- The [protocol](../PROTOCOL.md) and [frozen manifest](../locked.json) record paths, labels, earlier source evidence, commit ancestry, read digests and observed preexisting clues.
- The [cross-build check](comparison.json) verifies all responses and historical overlap. The [candidate](independent.json) and [baseline](../baseline/independent.json) audits preserve the actual text, negative exposures, incidental lines and host order.
- Run python -B compare.py from the transfer folder to recheck the comparison. The candidate SHA-256 is 7defc5b485d97545d71fcc3d502346740b216f06063ff18c84dd813e19fa73c8. The previous SHA-256 is f621a3f65bd73b0393cb5d935bab9571a86d49961df480ed9d7ef4c04d5492f9.
