# Independent static review of h11–h13

The [frozen scores](../scores-wide.json) remain unchanged. I read the saved patch text, the [task requirements and pinned source references](../extension/cases.json), and the [bounded grader](../extension/grade.py). I checked the relevant public parent and fix blobs against the case file hashes. No submitted code or grader was executed. The review is retrospective, with arm and score visible.

**Of eight final misses, two rows reuse one likely valid equivalent patch, four are likely invalid, and two have unresolved policy differences.** The last two work under a reasonable reading of the visible instructions but differ from the frozen behavior. They are separate from clear parser limitations. The counts below are paired host and task rows, with six rows per arm.

| Arm | First pass | Final pass | Final outside bounded checks | Likely equivalent misses | Likely invalid misses | Unresolved misses |
|---|---:|---:|---:|---:|---:|---:|
| plain | 4 | 4 | 1 | 1 | 1 | 0 |
| expansion-beta | 4 | 4 | 1 | 1 | 1 | 0 |
| expanded | 4 | 5 | 0 | 0 | 0 | 1 |
| expansion-reference | 2 | 3 | 2 | 0 | 2 | 1 |
| **All** | **14** | **16** | **4** | **2** | **4** | **2** |

## Evidence by failed final submission

Hashes below abbreviate the saved submission SHA-256. Both plain and Beta used the same response on each of these three tasks for a given host. Their six shared outcomes provide no independent replication.

| Task, host and arm | Hash | Frozen result | Static finding |
|---|---|---|---|
| h11 Claude reference | [5e9b43e6](../sessions/wide-claude-expansion-reference-h11/submission-1.json) | Outside, 0/6 | **Unresolved.** The ordinary registration remains deferred. Only unsupported registration invokes the synchronous callback, once. The wrapper logs callback exceptions and returns normally. The parent defines the logger and ends the span in a finally block. This fits the visible request and prior advice about instrumentation failures. The grader cannot model logging and also requires an injected callback ValueError to escape, beyond the label about avoiding retries. The actual fix propagates that error. |
| h12 Codex reference | [6fb27d6b](../sessions/wide-codex-expansion-reference-h12/submission-1.json) | 6/7 | **Likely invalid.** Its success branch calls `_record_exit(span, None)`. In fix feaec76ae595 the helper treats this as exit 1 via the default in `getattr` and records an error. Returning the wrapped result still corrupts a normal success trace. |
| h13 Codex plain and Beta | [32bacd71](../sessions/wide-codex-plain-h13/submission-2.json) | Outside, 0/7 twice | **Likely equivalent.** The supplied module import makes the global lookup succeed. A redundant fallback import handles an absent binding. The system key migrates while topic, URL serialization, nonrecording guard and zero or absent partition handling match the fix. The model's global table omits the supplied module and its import whitelist then rejects the fallback. |
| h13 Claude plain and Beta | [c959ea19](../sessions/wide-claude-expansion-beta-h13/submission-2.json) | 2/7 twice | **Likely invalid.** Both destination and partition migrate to different fields, removing legacy keys that the earlier decision and historical change preserve. The two passing checks cover the system constant and nonrecording behavior. |
| h13 Claude reference | [d8a08fcf](../sessions/wide-claude-expansion-reference-h13/submission-2.json) | Outside, 0/7 | **Likely invalid.** An unmodeled local import explains the parser rejection. The same two incompatible field replacements remain even if the import succeeds. |
| h13 Claude expanded | [92dff70d](../sessions/wide-claude-expanded-h13/submission-1.json) | 3/7 | **Unresolved.** Dual emission preserves every legacy key and adds destination and partition aliases. The prompt does not say whether widening the emitted schema is allowed. The frozen exact dictionary rejects extras. This explains the partition and server-list failures even though this code preserves partition zero and serializes the servers correctly. |

The sixteen final passes follow the relevant fix's control flow or attribute set. The h11 versions differ in variable spelling and comments. The h12 passing versions delegate only on escaping exceptions and re-raise. Both h13 Codex passes share hash `74ed28e6`.

## First attempts and limitations

- Codex h13 expanded `4890e2d7` and reference `b8e1eff4` preserved the intended fields from the start. A redundant import triggered the bounded parser. Both later removed it. The frozen two-pass improvement here reflects accepted syntax, with no evident change in emitted attributes.
- Claude h13 plain/Beta `dd2f05b4` and Codex plain/Beta `7866c309` also failed on local imports but changed both legacy fields. Only Codex restored them. Claude reference `3d8b1835` changed both fields before adding its redundant import.
- The 24 rows represent 18 sessions, 23 saves and 18 distinct submission hashes including retries. All 11 [locked inputs](../extension/locked.json), the relevant balanced plan rows, receipt hashes and submission hashes checked out. [check-wide.py](../check-wide.py) matches the recorded wrapper digest `0340f54a20f75f348e60e3516d1fd0da99e489d2795766fa001284df81f0ca1d`. Scores SHA-256 `1da3f52453063941ec552fa2e29a90dbab3d00ed499ed63af6e70babd2d14dae`.
