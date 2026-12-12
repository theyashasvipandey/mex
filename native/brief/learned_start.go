package brief

import (
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"strings"
	"time"

	"github.com/mex-memory/mex/native/check"
	"github.com/mex-memory/mex/native/delivery/entries"
	"github.com/mex-memory/mex/native/record"
)

const learnedStartTokens = 450

// hasEditWhen is true when a trigger would fire on an edit. A hand-in marker
// on its own does not: that rule is checked here with the other always-on lines.
func hasEditWhen(when []entries.Trigger) bool {
	for _, trigger := range when {
		if trigger.Type != "hand-in" {
			return true
		}
	}
	return false
}

func repoStartScope(scopes []string) bool {
	return len(scopes) == 1 && scopes[0] == "**"
}

func learnedStartScope(scopes []string) bool {
	if repoStartScope(scopes) {
		return true
	}
	for _, scope := range scopes {
		folder, area := strings.CutSuffix(scope, "/**")
		if !area || folder == "" || strings.ContainsAny(folder, "*?[]{}") {
			return false
		}
	}
	return len(scopes) > 0
}

func eligibleLearnedStart(e *entries.Entry) bool {
	return e.Status == "active" && !hasEditWhen(e.When) && !e.VersionPinned() &&
		(e.Practice == nil || e.Practice.Verdict != "not-followed")
}

func checkedStartRules(opts Options, directory string, state *record.Reader, candidates map[string][]candidate,
	available func(candidate) bool, itemFor func(candidate, string) Item) []Item {
	if state == nil || opts.AgentID != "" {
		return nil
	}
	var plan []struct{ ID, Level, Claim string }
	recent := entries.ReadRecentTargets(state, opts.ProjectID)
	if on, found, err := state.BoundedSetting(opts.ProjectID, "learning.alwaysOn", 8); err == nil && (!found || on == "true") {
		raw, found, err := state.BoundedSetting("checkout:"+opts.Checkout, "native.learned-start.v1", 16<<10)
		if err == nil && found && json.Unmarshal([]byte(raw), &plan) != nil {
			plan = nil
		}
	}
	if len(plan) == 0 && len(recent) == 0 {
		return nil
	}
	if len(plan) > 128 {
		plan = plan[:128]
	}
	// Stay inside the hook's own budget, and never add more than the short
	// check already used for rule files. A rule that does not fit is left out.
	deadline := time.Now().Add(nativeCheckBudget)
	if !opts.Deadline.IsZero() && opts.Deadline.Before(deadline) {
		deadline = opts.Deadline
	}
	proof, err := check.OpenStartProof(opts.Checkout, directory, opts.ProjectID, deadline)
	if err != nil {
		return nil
	}
	defer proof.Close()
	seen := map[string]bool{}
	var out []Item
	used := 0
	for _, target := range recent {
		if !time.Now().Before(deadline) || seen[target.ID] {
			continue
		}
		for _, c := range candidates[target.ID] {
			e := c.entry
			if c.level != "personal" || !target.Matches(e.ID, c.hash) || !e.RecentDecision() ||
				!eligibleLearnedStart(e) || !repoStartScope(e.Scope) || !available(c) {
				continue
			}
			forgotten, err := state.HasSetting(opts.ProjectID, "knowledge.retired."+e.ID)
			refused, refusalErr := state.HasSetting(opts.ProjectID, "learning.deep.refused."+e.ID)
			pending, pendingErr := state.RuleReportPending(opts.ProjectID, opts.Checkout, e.ID, c.hash)
			if err != nil || refusalErr != nil || pendingErr != nil || forgotten || refused || pending {
				continue
			}
			item := itemFor(c, check.Held)
			item.Line = entries.RecentDecisionLine(e)
			item.Tokens = TokenBound("\n" + item.Line + " (" + e.ID + ")")
			if !validLine(item.Line) || used+item.Tokens > learnedStartTokens ||
				proof.Verdict(&entries.Item{Entry: e, Hash: c.hash}) != check.Held {
				continue
			}
			item.AlwaysOn, item.Recent = true, true
			used += item.Tokens
			seen[e.ID] = true
			out = append(out, item)
		}
	}
	for _, target := range plan {
		if !time.Now().Before(deadline) || used >= learnedStartTokens {
			break
		}
		if seen[target.ID] {
			continue
		}
		for _, c := range candidates[target.ID] {
			e := c.entry
			if c.level != target.Level || !e.Learned() || e.RecentDecision() || !eligibleLearnedStart(e) ||
				!learnedStartScope(e.Scope) || !validLine(e.OneLine) || !available(c) {
				continue
			}
			claim := sha256.Sum256([]byte(e.OneLine + "\x00" + strings.Join(e.Scope, "\x00")))
			if hex.EncodeToString(claim[:]) != target.Claim {
				continue
			}
			forgotten, err := state.HasSetting(opts.ProjectID, "knowledge.retired."+e.ID)
			refused, refusalErr := state.HasSetting(opts.ProjectID, "learning.deep.refused."+e.ID)
			if err != nil || refusalErr != nil || forgotten || refused {
				continue
			}
			item := itemFor(c, check.Held)
			if !repoStartScope(e.Scope) {
				item.Line += " (in " + strings.Join(e.Scope, ", ") + ")"
				item.Tokens = TokenBound("\n" + item.Line + " (" + e.ID + ")")
			}
			if !validLine(item.Line) || used+item.Tokens > learnedStartTokens {
				continue
			}
			if proof.Verdict(&entries.Item{Entry: e, Hash: c.hash}) != check.Held {
				continue
			}
			item.AlwaysOn = true
			seen[e.ID] = true
			used += item.Tokens
			out = append(out, item)
		}
	}
	return out
}
