# Learn deeper

Learn deeper is setup's second step. It turns a team's written judgment into rules a coding agent gets at the
moment it matters: the review comments that led to a change, pull requests the team closed with a reason, reverts,
commits that name what caused a bug, decision records and contributor docs. It reads human judgment, not the code:
the code comes in only to anchor a lesson and to prove it.

Every learned rule carries the proof that made it. A code rule's pattern must match the code a reviewer objected
to and not the fix the author made, and it stays quiet on today's code. The rule then fires when an agent's edit
repeats the mistake, with the team's fix, and is withheld when the code no longer supports it.

## What it reads

| Source | Where it comes from | What it can teach |
| --- | --- | --- |
| Review threads from people with write access, with the code as reviewed, the merged fix and today's code | the forge (GitHub in 0.9.0) | team rules, where code belongs, how to use the repo's own APIs |
| Pull request descriptions by people with write access that say what was chosen or ruled out | the forge | the decision behind a change. Any description is context for the review threads of its change |
| Closed, unmerged pull requests with a maintainer's reason | the forge | what the team tried and ruled out |
| Reverts, joined to the reverted change and any re-land | local git history | what broke, and the fixed approach |
| Commits that say "regression from", "caused by" or "broken by", whose diff changes production code | local git history | pitfalls with a known cause |
| Decision records ("considered options", "rejected", "consequences") | the repository | decisions and the alternatives they beat |
| Contributor docs (CONTRIBUTING, development and architecture guides) | the repository | written team policy |
| Closed issues with a maintainer's explanation (off by default, `learning.deep.issues`) | the forge | ruled-out requests |

Agent rule files (`AGENTS.md`, `CLAUDE.md` and the other formats MEX imports) are never read as docs: setup's
first step already imports them. Docs are at most a quarter of a run's rules unless the repository has no review
history. Bot comments, minimised comments, authors without write access and anything that looks like a secret are
dropped. Reviewers are counted by a hashed key, never by name. A change's own author is not one of its reviewers: their
replies are context, and a note on their own lines counts only when it says what was chosen.

Of a description only what its author wrote is read: not hidden comments, ticked boxes, the repository's own template
or a block a program put there. A checklist's link to CONTRIBUTING is nobody's argument, and a template repeated in a
hundred descriptions is one statement. Nobody reviewed a description, so on its own it is strong only under a Decisions
heading, and descriptions take at most a quarter of the token budget. A closed change counts only with a reason in the
maintainer's own words ("superseded by" is a status), next to the first 512 bytes of what was proposed.

Each source is weighted, in code: whether the commented lines changed before merge (acted on), whether the
reviewer knows that path (listed in CODEOWNERS, or reviewed it before), a link to a guideline, generalising
wording ("always", "we don't", "instead use"), and a small pull request.

## The pipeline

| Stage | Model | What happens |
| --- | --- | --- |
| Harvest | none | Newest first, spread across the review window, until the run's token budget is reached. A change the search shows nobody discussed is not fetched. A cursor is saved, so weekly learning reads only what is newer |
| Triage | cheap | Keep or drop each item from its comment text alone, with a category and a one-line lesson. Nits, one-offs, questions, status and generic advice are dropped |
| First rules | best | The strongest items of the first batch are written right away, so the first rules arrive within minutes |
| Cluster | cheap | Code nominates pairs by shared files, identifiers or words. A cheap batch judges whether each pair gives the same rule, a related rule, or a different one. The strongest member leads each cluster. An earlier learned or refused entry also needs a same-rule verdict to match |
| Write | best | Several clusters per call. The writer sees each thread with the code as reviewed, the author's fix and today's code. It keeps only what this team decided, ruled out or got burned by, that a capable newcomer couldn't tell from the code |
| Judge evidence | cheap | Each writer or repair batch gets one check of its quoted clauses. Code verifies each quote in its source and rejects explicit reversals. Only supporting verdicts count. When a draft would add support to an earlier rule, the same batch compares the finished claim with that rule |
| Prove | none | Every clause needs a supporting quote. Each counted member must support the whole claim; the others get one round of their own, and a claim resting on one pull request without a strong signal is dropped. A pattern is kept only if it matches the reviewed code in every backed before/after pair, matches no fixed code and not its own "ok" example, is rare today (at most 3 occurrences in scope, and not in 2 or more files that are over 1% of it), and later commits on the default branch didn't keep adding it anyway. Every text file in scope up to 512 KB is read; a scope that can't be read in full is unknown, not rare |
| Repair | best | One turn for the entries that failed, with each failure's reason. A pattern that still fails is removed; the rule stays as text. A weak pattern is never kept |
| Route and save | none | Each lesson becomes one entry through the producer gate, with the checks below |

A lesson the gate keeps goes live at once as a trial rule ("learned, trial"): it is delivered where it applies and
pruned by use. It waits for a tick only when the gate gave no verdict, no quote was kept, or the person refused the
same lesson before. Written policy can also corroborate a review.

A norm the gate calls bundled is split into one action each. A reason sentence stays with the action before it.
One sentence splits on "and" or a semicolon only when both sides are actions and each names a different literal,
path, or symbol. Each part keeps the original quotes and is gated once. A part the gate does not keep is dropped.
There is no extra model call.

A norm from exactly one pull request is kept only as a file-scoped trial when a maintainer wrote it, it is not
disputed, it names a specific literal, symbol, or path, and a concrete file can be pinned. The scope is those
files, not the whole repo. A process trial is shown at hand-in only when that file was touched. Two or more pull
requests, a disputed review, an issue, a vague sentence, or no pinned file keep the earlier treatment.

On a new, non-weekly run the writer looks for repeated choices and individual decisions in the same pass.
An explanation in a merged pull request can support a narrow personal trial when the author has verified
write access. The writer must cite the author's own words and identify the relevant files. Each must be a
changed production file in the observed area where at least two of the cited identifiers still appear
together in a short code expression. The names help locate the choice. They cannot establish the decision
on their own. This path needs an explicit keep from the reviewer. It cannot create a blocking pattern,
revive a rejected entry or turn a local implementation into a hand-in requirement.

When a later draft claims to support a rule saved early in the same run, its scope and restrictions are
checked before adding that evidence. A new job also keeps the selected source examples for each review
request in its temporary data. A retry can reuse them when the pinned revision, drafts and earlier rules
still match. Older jobs keep their original prompt format.

An instruction that applies to every case can stay proposed even after the reviewer accepts it.
If all the quotes cited as general rules explicitly exclude cases and the instruction drops the
exclusion, the agent leaves the wording and evidence for a person to review. This check looks for
explicit language such as “every other” and “unless”. It cannot recover an exception that was
already missing from the cited passages.

## What a learned rule carries

- `when` patterns: the anti-pattern (the code reviewers objected to) and, where the fix has one, the required form.
- `fix`: a verbatim slice of the merged fix, at most 10 lines, shown when the rule stops an edit.
- A kept quote: at most 25 words of the source, secret-scanned, in the person's own copy only. `mex recall` shows
  it. It is never pushed to an agent, and `mex share` and every team write strip it.
- Checks (see [knowledge-checks](knowledge-checks.md)):
  - `fixture` (complete): the before and after code the rule was proven on, re-run against its current patterns.
  - the fix target, a `pattern` check with `expect: present` (complete). The reviewed file must still contain the
    fixed code. Removing it or leaving it only in a comment withholds the rule.
  - the anti-pattern's count today, a `pattern` check with `expect: at-most` (supporting): a rise sends the rule to
    the judge; a fall (the team cleaning up) changes nothing.
  - `scope` (complete): the rule governs at least one file.
  - the cited review comments, `source` with a URL (supporting): re-fetched weekly; an edited or deleted comment
    sends the rule to the judge.
  - `quote` for a doc-backed rule: its passage is relocated, not the whole file hashed; an unrelated doc edit costs
    nothing, a reworded passage goes to the judge, a removed one withholds the rule.
  - `until` for a time-bound decision ("removed in v5"): the rule is withheld once the version is reached.

## Where learned rules reach the agent

Deep analysis also checks the newest 40 merged and 25 closed, unmerged pull
requests for recent team decisions. It reads team discussion, revert messages,
and contributor and decision documents in one bounded call. Each decision
needs an exact quote. A newer merge that reverses the decision removes it.
Submission requirements go through the process rule checks.

Up to eight recent decisions are kept as trials. A decision reaches the agent on the first applicable
read or edit while its checks hold. For a repository-wide personal trial that names an API, a file read
needs a matching identifier or other evidence of the subject. An unrelated read leaves the trial
available for a later match. General repository policies and explicit file scopes keep their usual timing.
Each decision goes out once per context epoch. Weekly learning rechecks the sample and retires
decisions it can no longer support. Use `mex wrong <id> "<reason>"` to report one.

If a review names an unverified release, its instruction stays hidden. A matching source read can still
point to a current migration guide when a live personal trial names the file and one guide, and the guide
has a unique passage connecting the two major versions, a function in the read and a sentence from the review.
The pointer gives the function and location. The agent must check whether the transition applies.

| Learned thing | When the agent gets it |
| --- | --- |
| A code rule with a proven pattern | At the edit that adds the anti-pattern in scope: the speed bump stops it once, with the team's fix |
| A decision with a proven rejected pattern | At the edit that brings the rejected approach back, in scope or in a manifest |
| A rule, decision or pitfall with a path scope and no pattern | At the first read or edit of a file it governs, through hooks |
| A process rule, such as a commit, push, pull request, changelog, or release step | Once, before that command, on Claude Code and Codex. An unchecked rule can add context when its other checks hold. Strong, confirmed rules can stop the command once when the team's recent merges follow them. A rule that names a specific release or version needs followed practice. Text that does not fit can appear at the next hand-in or at Stop. Stop does not block |
| A broad rule or recent decision with no edit trigger | At the first read or edit of any file it covers, through hooks. Nothing learned loads at session start |
| Anything learned | On `mex recall <id>`, with its reason, fix, source and current verdict |

Learned rules reach Claude Code and Codex through hooks only. MEX's rule files carry no learned lines: a rule
file is read before any check can run. Every channel (first touch, hand-in, Stop, the speed bump, recall and
status) gives a learned rule from one verdict. The background check stage decides it with every input, the
checkout, the file index and the link records, and stores it under a key over those inputs. A hook reuses the
stored verdict while the key is unchanged. A rule whose inputs changed is decided in the hook by the same
evaluator, up to 12 rules per call; a rule past that is a pointer to recall, and the stage is queued. The
limit is a count, not a clock, so a busy machine gives the agent the same rules as an idle one. Only a held
verdict is given. A rule file an older build wrote is rebuilt at the next upgrade or rebuild; until then the
session start judges each learned line in it by the stored verdict, and names only those that no longer hold.
Lines past the room for named corrections are counted, never the rest of the file. Agents without hooks no longer get learned rules from rule files.

## Staying true

Personal and shared learned rules follow the same table: a broken rule is withheld, and a changed one is replaced
by a pointer ("MEX is re-checking a learned rule: `mex recall <id>`"), never served in full. The judge can confirm
a rule and renew the baselines of the checks that failed. When a symbol a rule names moves, the entry follows it.

Agents can report a wrong rule with `mex wrong <id> "<reason>"`, and every rule file says so. A reason can be typed:
`contradicted <file>:<line>` (a line in this checkout), `rejected-by-ci`, `not-applicable`, or free text. From an
agent this does not retire the rule. That revision is held in that checkout until the judge confirms the same
report, or a person runs `mex review verify <id>`. Any other judge result keeps the hold. From a person's own
terminal it retires a personal rule, or previews a team one, as before.

A process rule also carries a check a merged pull request can show: the base branch, the head branch, the title,
a body heading, the commit subjects, or two paths that change together. A command, or anything a pull request
does not show, has no check. When the writer leaves the check out, MEX reads one from the rule text if the
sentence clearly names a single form, and keeps a check the writer did give. A learned rule hand-in would show
is scored the same way, even when it was not saved on the process route. At the end of a learning run, and again on the weekly run, MEX reads the newest
100 merged pull requests from before that window and scores the check. It needs at least 5 matching pull
requests, and at least 70% of the newest 10 of those (or of all of them, when fewer than 10 match). The count
is an integer test, `follows * 10 >= newest * 7`, so 7 of 10 counts and 6 of 10 does not. A pull request
merged after the window does not count. Bot pull requests stay in the sample. A truncated commit list is not
treated as a pass. The result is stored on the rule: followed, not followed, too few matching pull requests,
or unchecked.

Hand-in can show followed and unchecked rules, including older rules without a practice result, when their
source checks hold. Followed rules show the count, such as "Followed in 9 of the team's last 10 matching pull
requests." Only followed rules can stop a command. Hand-in leaves out rules with too few matching pull requests.
Rules that recent merges contradict stay out of delivery and recall. Specific release or version rules need
a followed result. The weekly run scores the same check again. If merged pull requests cannot be read, a rule
keeps its last result.

The next edit after a pattern is shown is heeded when it stays clean, and ignored when it still matches or repeats
a stopped edit. An edit the tool did not show stays unresolved. A hand-in stop is heeded when the commit is run
again and the named obligation is met, and ignored when it is run again without that. A stop with nothing the hook
can check stays unresolved. Unresolved counts in the total, not as heeded. A learned pattern is demoted when stops
are at least 20 and ignored uses, including wrong reports, are above 10% of them. It stops firing and stays as text, with
a Review item saying why. The entry, its pattern and its proof are kept, and restoring it from Review starts the
count again.

The cited review comments are re-fetched weekly, 100 per request, within the automatic allowance. An edited or
deleted comment makes the rule changed: it goes to the judge, and agents get a pointer instead of the rule until then.
When a complete group cannot be read, or the reply does not include every node, a source that was never read is
recorded `unavailable` with the time it was attempted; a source with a known state keeps it, so a pass without network
changes nothing. An `unavailable` source is not treated as edited. An old `same` observation alone does not hold a rule
back: only when no weekly pass has read the source for 60 days is the rule withheld, and status says why and how to fix
it. A pass more than a week overdue is queued at the next background start, then retried at most once a day. A stored
verdict is keyed by the link's class (current or lapsed), so a renewed read brings the rule back without a manual step.
An incomplete group is left unwritten. A shared copy can carry the node ids and optional
per-node hashes beside the manifest, without adding fields to a source a current reader already accepts. A checkout
that has no local group imports that list the next time the network pass starts.

A judge result of still true renews every failed check to what the judge saw: a file hash, a literal, a fingerprint,
a count, a quote, and the hash of a URL the judge read. A passing check is left as it was. An `until` check is not
renewed. If any failed check cannot be renewed, the answer is saved as cannot-tell and the baselines stay. A URL
that changed again after the judge read it is not renewed. A required literal is stored with its own pattern count,
so a migration can be seen as the anti-pattern rising and the required form falling.

A rule with no check that reads the repository (URL sources alone don't count) goes to Review after 90 days without
a tick, a judge confirmation or a recorded follow. A prose delivery is not a follow by itself. It counts as followed
when the session has ended and every later edit of that file stayed clean, or, for a procedure with no edit pattern,
its command passed and no edit was missed. That follow is tied to the revision, so a new revision starts again, and
it resets the 90-day review. Anchored rules have no time limit. When the team retires a rule on the default
branch, the person's copy is retired too: by id, by the source both were learned from, or by exactly the same claim.

## The review list

At the end of a run, bare `mex` in a terminal lists everything that was learned, a page at a time: each rule's claim,
why, fix and source. Trial rules are already live; they are grouped by where they apply (files, or the whole
repository), one short line each. Enter keeps them as trials, a number ticks one to make it permanent, and `d` drops
every unticked trial. A waiting rule stays waiting until it is ticked. Enter goes to the next page and on the last one
saves every decision together, and `q` leaves without saving anything. If an entry changed meanwhile, nothing is saved and the list is shown again next time.

A person can leave an item waiting without refusing it. Enter on a row that is already proposed records a wait at
any support count. That wait is not a refusal: the claim is not tombstoned, and a different lesson is not forgotten.
Later weekly evidence may add support and list the item again, and the entry stays proposed until the person ticks
it. Dropping a rule retires it. Unticking a rule that was already in force is a refusal, and a later lesson that is
clearly the same is refused before the writer is paid. A lesson that is only about the same thing may be a different
one: it is written with the dropped rules in view and waits for a tick, even when the code proves it.

After a wait or a drop, the terminal says when a shared team copy is a separate copy and is unchanged, and that rule
text an agent has already loaded stays until that agent starts again. Generated rule files are rebuilt when no agent
session is running. Recall of a proposed or retired learned entry says the same. The Hub screen is deferred; it reads
the same `learning.deep.review.<jobId>` rows the terminal lists, including rows from a weekly, failed, or cancelled run.

`v` then a number offers one call to the person's own agent using evidence collected from the checkout. It shows an
estimated 32,000 tokens and a 48,000-token answer limit before consent. The run can still be billed if it exceeds
that limit and the answer is discarded. The call has a two-minute timeout. Evidence has to name a file in the checkout and a line
that file contains. Keep is staged only when the producer gate accepts the rule as active. A rewrite is staged only
when the gate accepts the new wording, and saving it leaves the rule waiting for a tick. A wording the gate rejects
stays as it was. Drop remains the person's retirement on save.

The list also replays the person's last 20 commits in the repository, by their git email, through delivery's own
matching, at no cost: up to three lines on which rules would have stopped an edit, then which would have been shown
when a file was touched. Those lines are a hypothetical replay of past commits, not an observed stop. Paths from
that replay are stored with forward slashes. On Windows, scope matching follows the checkout's spelling without
regard to case. A scope is still stored with forward slashes.

Each candidate that does not become a saved rule keeps a disposition outside the rows deleted at the end of the run:
dropped, quota, bad output, an earlier unit already written, a proof downgrade, a duplicate, or an interrupted call
whose answer was lost. The receipt stores ids and a short reason, not the source text.

A linter name in a comment, or a file that is not a rules table, is not proof the rule exists or is enabled. An
explicit off setting is not enabled. A rules table that does not list the rule can still suggest enabling it.
Follow and ignore for issues, linter suggestions, and alternatives are counted from the settled delivery of that
entry. An edit that matches more than one learned procedure is not counted as a follow for any of them. Real-agent
metrics for this beta wait until the audit's other blockers are confirmed on their own.

Without a terminal (an agent, a script, CI) nothing is asked; the next `mex` in a terminal asks.

## Cost, consent and privacy

- `mex learn --dry-run` shows the estimate, ceiling, source counts and gaps. It reads review history and git, spends no
  tokens, and saves and queues nothing.
- Enter starts it and `s` skips it. A skip is saved for that repo, so a later `mex` does not offer again; `mex learn` does.
  The offer does not show a token estimate, the ceiling, or a share of recent use. The estimate and ceiling stay in the
  plan: learning pauses before a call that would pass the ceiling, and `mex learn --dry-run` shows them.
  It runs through the person's own Claude Code or Codex with no tools, in an empty private folder, and never from
  an agent, a script or CI. The Codex estimate is calibrated on measured runs. The ceiling keeps the original call
  allowances.
- Weekly learning runs within the automatic 3% allowance, only when no agent session is active.
- Everything the run reads (comments, code regions, pull request text) is deleted when the run ends, however it
  ends; the rules, their proofs and the kept quote remain. Learned rules stay personal ("learned, not shared")
  until `mex share`, which needs two pull requests' evidence for a review rule.
- Past-session learning is not part of learn deeper.

## Trials

Change the project trials with `mex config set <key> on|off --project`. The learning receipt keeps trial totals
and the IDs of entries the trials saved. Delivery outcomes are counted separately from proposals.

Learned prose scoped only to exact file paths stays scoped to those files.
A `**` scope always counts as repository-wide. With at least 20 indexed source
files, a rule with a glob counts as repository-wide if its scopes together
match at least 30% of those files, counting each file once. Below 20 indexed
source files, filename globs with no directory restriction, such as `**/*.go`,
also count as repository-wide. One such Go rule
accounted for 74% of one grader's wrong learned deliveries in the fresh-repo
test of learn deeper on 10 repos (measured). Such a rule, like any learned rule, comes at the first read or
edit of a file it covers, while its checks hold. `learning.alwaysOn` is still accepted and no longer changes anything. The
hand-in reminder has its own practice and evidence checks.
File-touch delivery and prose Stop checks use narrower
scopes. A proven edit pattern can still fire at a matching edit. A hand-in marker is not an edit pattern.

| Trial | Setting and default | Cost | How outcomes are counted |
| --- | --- | --- | --- |
| Prose checks after Stop | `learning.stopCheck`, off | One cheap call for up to three scoped rules and up to 12 KiB of diff. Runs when agents are idle, within the 3% automatic allowance | The next prompt gets each pointer once. Recall or a change to the flagged line counts as followed. A delivered pointer with neither counts as ignored when the observation ends |
| Procedures from Git history | `learning.procedures`, off | Up to five cheap calls within the 3% automatic allowance. The estimate includes them when enabled | A procedure waits for a tick. After it fires on file creation, the delivery receipt counts a successful edit in another role as followed, and only when that edit matches this procedure alone. A settled delivery without one counts as ignored |
| Rejected alternatives | Included in learn deeper | Part of the writer call | The learning receipt counts alternatives present in the saved text. Speed bump receipts distinguish edits that heed the bump from explicit overrides by entry ID |
| PR Decisions section | `learning.prDecisions`, off | No extra model call. The instruction adds one line to local generated rule files | Among PR descriptions read, count those with and without a nonempty Decisions section. The count describes adoption in that sample |
| Linter suggestions | Included in learn deeper | Part of the writer call | The receipt counts saved suggestions to enable a linter rule. A settled delivery of that entry counts as followed or ignored. A name in a comment is not treated as enabled |
| Closed issues | `learning.deep.issues`, off | Qualifying issues count toward the harvest budget | The receipt counts issue sources kept after sorting. A settled delivery of a saved entry with issue evidence counts as followed or ignored |

Stop records paths and rule IDs and returns before the background job runs. The job checks the diff in an empty
private directory and keeps diff text in memory for the call. Each pointer stores the rule ID, location and line
hash and reaches the agent on prompt submission.
