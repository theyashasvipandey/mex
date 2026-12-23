# Deep analysis to perfection: handoff (11 Dec 2026, 19:50 IST)

> **15 December update**  This is the original historical plan. For the current checkout, evidence, unfinished work and restart commands, read the [latest session handoff](design/oss/0.9/implementation/learning-09/SESSION-2026-12-15.md) and [STATE.md](STATE.md) first.

You are taking over as **director** of the deep-analysis ("learn deeper") work for MEX 0.9.0. The owner is Yashasvi (mex maintainer). You direct and verify; builders write code. Only the owner pushes.

## Read this first: why this matters, and the bar
This is the part of MEX the owner cares about most, and the part we're most excited about. Deep analysis gives a coding agent what it cannot see on its own: the things a team has already corrected in review, the unwritten rules, the "we don't do it that way here". It delivers that at the exact moment the agent is about to make the same mistake again. When it works, the agent behaves like a teammate who has read every past review, and the person using it can see why: "you were told this in PR #412; here is the team's fix." No other tool does this well yet. The other tool we measure against is close to us today, nearly a tie. That has to end. We want a clear, honest, measured win that we would be proud to put in front of developers.

You have the owner's full trust and full ownership. Treat this as your own work. Think it through, question the plan if the data says so, research when you need to, and build what actually works. Don't build something just because it was planned. The owner is hyped about this. Be hyped too, and let that show as care, not as claims.

**What perfection means here, concretely:**
- **Right:** every rule delivered is the team's own, specific, and true at the current code. A wrong, stale, vague or irrelevant rule is worse than none. Zero stale rules delivered, ever. Trials are labelled as trials.
- **On time:** the rule arrives right before the mistake: at the file, at the edit, at hand-in (commit, PR, Stop). It does not arrive as a wall of text at session start.
- **Cheap:** a few dozen tokens per session, not hundreds. Hooks stay fast and fail open.
- **Every case covered:**
  - first run, weekly re-run, interrupted and resumed run;
  - no network, rate limits, a renamed repo;
  - empty, huge or monorepo repos, Windows and Linux;
  - two `mex` processes at once;
  - the user marking a rule wrong;
  - a rule going stale after a refactor;
  - read-only sessions;
  - subagent edits;
  - Claude Code and Codex now, with the other 7 agents noted for later.
- **Proven:** every fix ships with a test that fails without it, and a probe for what must NOT happen. Nothing is "done" until you have run the tests yourself and checked every acceptance box. Say exactly what you ran.
- **Every gap built:** when you find a gap, build it now with proof. Don't file it for later unless the owner decides so. Drop an idea only for a concrete, measured reason (Phase 1 did this for three ideas).
- **Honest:** numbers come from runs, never projections. Claims for marketing must survive per-repo checks (no win carried by one repo; devicon is the known outlier). If a result is bad, say so plainly and find the next lever.

The win we're going for is to be **clearly ahead on objections prevented, with far less wrong advice, about 5x less text, and nothing stale**. "Never wrong, never stale" is something no rival can claim. That is the story we want to earn.

## Goal (owner's definition of perfect, 27 Nov)
The agent hears the team's own rule, with the team's fix, right before it would repeat a corrected mistake. Never a wrong, stale or irrelevant rule. Costs almost nothing. Beat the other tool on the knowledge-delivery part. Every edge case covered. Every gap found gets built (not deferred), and every fix gets a test that fails without it plus a probe for what must not happen.

**Proof bars (lock before measuring):** on 10 fresh repos never used in development, MEX's learned knowledge prevents clearly more later maintainer objections than the other tool. The interval must be above 0 under both graders (Claude and GPT), and MEX must win on most repos. It also needs less wrong advice, less text, and 0 stale rules. In real Claude Code / Codex sessions, agents with MEX repeat fewer objected mistakes than agents without it. Every item of Linear OSS-98 is closed or decided with evidence.

## Where things are
- Repo: `C:\Users\yasha\MEX\mex`. Upstream `mex-memory/mex` (public); fork `origin` = theyashasvipandey/mex. Integration branch **`next2`** (d3ca21be). `main` = published releases.
- Rig: `C:\mex-test-tmp\da2\`
  - `briefs/` holds the builder briefs: `00-rules-cursor.md` is the standing rules prepended to every brief; `c1..c4-*.md` are the jobs; `ho-*.md` are the handovers.
  - `progress/<job>.md` holds the builders' live notes.
  - `reports/<job>.md` holds the final reports. `reports/A-phase1.md` is the $0 miss study (read it).
  - `runs/` holds the logs.
  - `scratch/` holds the builders' scratch (A's scripts are in `scratch/A/`).
  - `ref/` holds private design docs (ticket learning-09 and contracts). Never give these to Cursor/Grok; those models are marked no-ZDR.
  - `v4/` holds the 27–28 Nov eval kit and results; its 10 repos are now a dev set.
  - `duet/` holds the export folder for patches and prompts.
- Worktrees (each with `node_modules` a junction to the main repo's; never delete through it):

| dir | branch | job | state at handoff |
|---|---|---|---|
| c1 | da2/truth | items 23, 10, 11, 36 (stored truth, judge renewal, weekly overlap, first-session staleness) | **DONE** 19:58: 5 commits, clean tree; 769 TS tests + Go pass per builder; report `reports/c1.md`; needs review. Note: repo-wide learned text no longer written into rule files (delivered in session brief only when a live check holds), a change to what is delivered |
| c2 | da2/live-use | items 12, 13, 14, 35-part (noise ledger, "followed" renewal, would-fire incl. trials, `mex wrong` hold); takes record migration 19 | **DONE** 20:02: 2 commits, clean tree; 749 TS tests pass per builder; edit hook p50 97 ms vs 90 ms; one Go test hit a deadline under parallel load (passed alone: check it is not a real flake); report `reports/c2.md`; needs review |
| c3 | da2/harvest | items 15, 16, 17-rest (process labels, triage retry, cause commits, coverage, cursors) | **DONE**: 11 commits; 640 learn-deeper tests pass; report `reports/c3.md`; needs review |
| c4 | da2/submit | new from Phase 1: hand-in-moment delivery of learned process rules, split bundled rules, single-PR scoped trials; migration 20 if needed | Cursor running; just started |

- Launch a builder: `bash C:/mex-test-tmp/da2/launch-cursor.sh <job> <branch> <brief.md> [handover.md]` (Cursor agent, `grok-4.7-xhigh`). Stagger launches about 12 s apart (config-file race). Each job writes `runs/<job>-cursor-<time>.log`, and the last lines are its summary.

## Phase 1 findings (reports/A-phase1.md)
- Outside devicon, the shipped MEX equals the baseline. The other tool is 6–7 catches ahead there.
- **Biggest lever = delivery:** 34 learned repo-wide rules sit on the "pull" route and are never delivered. Delivering them is measured at +11/+12 catches (+2.7/+3.0 pts), with wrong advice of 0.05/0.25 per session. That puts MEX ahead outside devicon. They are process rules, so deliver them at hand-in (commit/PR/Stop). This is job c4.
- Co-change obligations: don't build as planned (otel stale hazard: 234/422 PRs wrong). A narrow tests/registry version is worth about +1 pt and is optional.
- Proving from the PR's own diff: 0–2 catches. Maintainer follow-up commits: 3–4 of 125. Don't build either.
- History ceiling: about 23% of misses learnable, 9% partly, 68% have no prior trace in comments, contributor docs or commits. Docs/CONTRIBUTING are already harvested.
- Drops: "bundled" drops good rules (split them instead). The single-PR support drop loses the most good rules (c4 handles both).

## Next steps
1. When each job finishes: read its report, check `git log --format=%B upstream/next2..HEAD` for attribution trailers (none allowed; rewrite away), and review the diff strictly. Independently run: `npm run typecheck`, `npm run build:node`, `node node_modules/vitest/vitest.mjs run src/learn-deeper/__tests__ --maxWorkers=4` (plus the areas touched), and `cd native && go vet ./... && go test ./...` for Go changes. Probe what must NOT happen. This Windows machine is noisy: compare a failure against the same test without the change.
2. Merge c1–c4 into one integration branch off next2 (e.g. `da2/integration`), resolving conflicts (c2 and c4 share delivery files). Run the full test bar again.
3. Append agent-specific findings from each report's "Other agents" section to mex-design `oss/0.9/other-agents-parity.md`. Don't pull or reset the stale local mex-design checkout; work from a fresh worktree of origin/main.
4. Re-measure: replay the v4 dev set with the new build ($0 where cached grades allow), then a **paid** proof run on 10 fresh repos + the latest other tool + both graders + a real-agent arm. A paid run needs a written quote and the owner's plain "go" first.
5. Then: OSS-98 items still open (18–21 trials; 24–33 proof and learning; 37–38 known limits; 6, 7, 8, 40 decided by Phase 1 data). Update Linear OSS-98's progress section.

## Standing rules (owner's, all still in force)
- No AI attribution in mex commits or PRs (no Co-Authored-By, no "Generated with"). Plain PR text, no ticket ids. Never name rival tools in anything committed to mex.
- Push, PR, merge, or any paid run only with the owner's explicit OK; quote cost first. Get a go before launching new jobs (a general "do whatever" is not a go). One commit per finished piece; no history rewrites on pushed branches.
- Never run bare `mex` in a terminal/PTY, and never send Enter near the paid deep-analysis offer. `mex learn` only with `--dry-run` unless a paid run was approved.
- Worktree cleanup after each job: unlink the `node_modules` junction first, never `git worktree remove --force`, then delete scratch.
- Disk is tight (about 15 GB free): at most 2–3 builder jobs at once.
- README is owner-only. Check PR CI before saying "done". Fix flaky tests at the cause.
- Talk to the owner short and plain, no jargon.
- Still unanswered from the 0.9 status (raise when relevant): release-04 freeze vs guard run; when the other-agents pass happens; stale Linear issues (OSS-48/49/71/72, OSS-54/96); release docs promise 9 agents/Hub v1/session learning; release-06 says `next`, which should be `next2`.

## How to run this from Duet
- **Cost:** Duet's own thinking runs on its weekly credit ($500 a week, $75 per 24 h). Grok sessions bill the owner's Cursor plan. Claude Code sessions you start bill the owner's Pro limits, so use them only for hard reviews or diagnosis. Grok does well on bounded jobs with the cause already found and a clear pass bar, and is weaker at open-ended diagnosis: brief it that way and review strictly.
- **Reaching this machine:** you can't see these files directly. Start a session on the owner's computer that works in `C:\mex-test-tmp\da2\` and reports back.
- **Keep the owner posted** in short, plain lines: what finished, what you found, what you're doing next, and anything that needs their go.

## Marketing (owner-approved directions; research and draft freely, publish nothing without the owner)
1. **"AI agents that follow your project's rules."** The pain is AI-written PRs that repeat mistakes the team already corrected in review. MEX enforces the team's own review history at the edit, with the team's fix.
2. **Findings as shareable content:** what a repo's review history teaches. Show the team's real rules, with links to the PRs they came from.
- A full public benchmark (like LongMemEval / LoCoMo / BEAM) is reserved for after 0.9. For 0.9, use the internal replay plus the fresh-repo proof run.
- Public numbers only after the proof run passes its locked bars and per-repo checks. Never name the rival tool in anything committed to mex. Marketing material outside the repo may compare honestly.
