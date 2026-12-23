# Launch material for the Learn Deeper review

Private drafts. No publication or competitor claim is approved by this document.

## Primary demo for engineering review

**Lead** Who owns the semicolon?

A T-SQL parser needs to recognize a new statement in a batch. An earlier review established that the file parser owns statement terminators. Show the two final Codex answers on h03 side by side. The only difference in the submitted source is one line inside the statement grammar.

```diff
-        Ref("DelimiterGrammar", optional=True),
```

1. Show the request to support `END CONVERSATION` and [the original delivery record](../night-16/delivery/results.json). The MEX trace contained four reminders, including one about the parent parser. The [Beta 2 trace](../night-16/beta2/results.json) contained none on that prompt and reused the no-advice answer.
2. Show that one-line difference and run the same structural SQLFluff regression on both saved fragments, in the surrounding upstream fix. [With the line](sql-check/run1/h03-c90274fc4a48.log) the parse tree differs. [Without it](sql-check/run1/h03-7701f6b4ba49.log) the test passes.
3. End on the limit of the example. One line changed the outcome of this parser test. We cannot infer which reminder changed the model's decision. The other solver passed with both products. The MEX reminder also showed up on a nearby negative control. Establish the same outcome on a fresh example before making a broader performance claim.

This is a retrospective demo. The runner supplied the registration code outside the submitted fragment. Keep [the offline verifier](runtime.py) and [test plan](sql-check/PLAN.md) with any internal recording. For public use, remove private paths, job details, prompts, panel IDs and unrelated repository content.

## Second demo on the limits of a reminder

**Lead** Your agent can read the file. Can it remember why the last reviewer said no?

Use the Click callback-parameter example from the [13-task study](../night-16/REPORT.md). A developer adds a warning for invalid callback parameter names. It is a deprecation warning for the command author. An older project review drew a distinction between the text printed to users and diagnostics for developers.

1. Start with the requested warning in `src/click/core.py`. Ask which audience will see it.
2. Show the actual first read. MEX surfaces the audience distinction from a previous review. Open the source and let the maintainer verify the wording.
3. Show the local candidate patch. It uses a developer warning, includes the declaration, and gives the cutoff version. Then show the [actual Click test result](click-check/README.md). The original grader accepted this submission, but six checks failed on warning wording. Present this as a delivery example and disclose the failures on screen.
4. Show the cost honestly. That read also showed three other reminders. A second clip can use the same file for a different question where the filter stays quiet. Use the recorded evidence for both clips.

The [edited task and control](competitor/blind.json) are historical fixtures. The [mapping](competitor/mapping.json) and original [Codex candidate](../night-16/sessions/rc5-additional-codex-h07/submission-1.json) stay private. Reproduce the screen from an approved public example before using it outside the team. The clip must avoid implying a successful edit or upstream acceptance.

## Copy for a release that has passed its checks

**Headline** Bring past code reviews into the next edit.

**Short description** MEX can turn a maintainer’s decision into a local reminder with a link back to the discussion. When an agent reads a relevant file, it can see the constraint before writing code. You can inspect the source, keep the reminder or retire it.

**Short technical post** A pull request can explain why two similar changes need different treatment. The next agent often sees only the code that landed. We tested whether a reminder from that discussion would appear on the right read, and whether it would stay out of a nearby task. Those two questions led to different fixes. A rule can be true and still be the wrong interruption.

## Engineering stories

* **A helpful reminder can still lead to a failing patch.** All eight callback-warning submissions failed at least one original Click check. Another submission passed the Click helper tests after our original grader rejected it. Explain the difference between seeing useful context and solving the task.

* **The rewrite that looked good until we ran the whole pipeline.** On a fixed set of 174 instructions, the reviewers jointly accepted 23 more after editing. With fresh generation on the same two projects, the proposed pipeline produced 14 fewer accepted active instructions. Keep the difference between a controlled editing test and separate complete model draws explicit.
* **One chart needs two denominators.** On Novu, joint approval rose from 104/135 to 93/109. The smaller set looks better by percentage. It contains 11 fewer approved instructions. Show counts, splits and exclusions together.
* **When a metadata change breaks a citation.** Two real contributor-guide notes lost section links after their practice information changed. Show the failing test, the atomic update and how a genuine user edit still invalidates the old proof.
* **When to say nothing.** Thirteen edits have thirteen neighboring requests on the same files. In the development replay the number of controls with any learned line fell from 8 to 4 per host between RC7 and RC8. All ten jointly direct lines per host still appeared on edits. This was tuned on the examples. The first RC8 replay had seven deadline errors. Describe those errors and the independent need to test unseen requests.

## Numbers that require qualification

Use [measured results](observed.json) and the [release review](REPORT.md) in internal material. The two reviewers are models. “Accepted” means both rated the text supported and actionable. A note can pass this check and still be stale, missing at the right moment or unnecessary for a task. Present absolute numerators and denominators alongside any percentage. A clean release run and new evidence with independent task selection are needed for public performance promises.

Do not imply an installed Trail Code comparison, a general coding accuracy gain, a 90% acceptance rate, an across-platform latency win or a dollar cost reduction. A competitor ranking from a count of excerpts or a hand-selected reference would give readers the wrong conclusion. The historical objection comparison still favors the archive on some readings. No user-specific paths, private screenshots or raw transcripts belong in a public post.
