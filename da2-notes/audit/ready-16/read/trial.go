package delivery

import (
	"github.com/mex-memory/mex/native/delivery/entries"
	"github.com/mex-memory/mex/native/delivery/rank"
	"strings"
)

// A specific explanation explicitly circumscribed by the user is not
// an invitation to spend an unrelated trial. Preserve hand-in, edits,
// concrete requests about recommendations, and ordinary eligibility.
var inspectionStart = lazy(`(?i)^(?:please\s+)?(?:explain|describe|trace)\s+(?:how|what|which|why|when|where|whether)\b`)
var furtherRequest = lazy(`(?i)[?!;\n]|\.\s|\b(?:then|should|would|could|ought|recommend|suggest|please|instead|best|conventions?|rules?|polic(?:y|ies))\b|\b(?:and|but|also)\s+(?:add|fix|change|update|replace|modify|implement|check|make|keep|explain|describe|trace)\b`)
var localContainer = lazy(`(?i)\b(?:in|within|inside|of) (?:this|that|the current) (?:class|file|directory|function|module|package|method|folder|component)\b`)

func inspectTerms(work string, excluded map[string]bool) map[string]bool {
	if len(excluded) == 0 || !inspectionStart().MatchString(work) || furtherRequest().MatchString(work) {
		return nil
	}
	// A single fragment of a compound identifier doesn't name the question.
	// Keep a named API or a repeated phrase as independent evidence below.
	words := subjectTerms(localContainer().ReplaceAllString(strings.ReplaceAll(strings.ToLower(work), "_", ""), ","))
	if len(words) < 4 {
		return nil
	}
	return words
}

func postponeInspection(it *entries.Item, work string, words, excluded map[string]bool, pairs map[[2]string]bool) bool {
	if len(words) == 0 {
		return false
	}
	e := it.Entry
	if e.Kind != "rule" || e.Source.Type != "review" || len(e.When) != 0 || processRule(e) || e.VersionPinned() || strings.HasPrefix(e.OneLine, "When ") {
		return false
	}
	// A lightweight positive practice bit alone doesn't establish unchecked.
	if it.HasPractice && e.Practice == nil {
		return false
	}
	if p := e.Practice; p != nil && (p.Verdict != "unchecked" || p.Form != "" || p.Check != nil || p.Changed != nil) {
		return false
	}
	if !folderScopes(e) && !(len(e.Scope) == 1 && e.Scope[0] == "**") {
		return false
	}
	if namesSymbol(work, e.OneLine) {
		return false
	}
	if _, ok := sharedPhrase(e.OneLine, pairs); ok {
		return false
	}
	subject := subjectTerms(e.OneLine)
	if len(subject) < 3 {
		return false
	}
	omitted := false
	for term := range subject {
		if words[term] {
			return false
		}
		omitted = omitted || excluded[term]
	}
	return omitted
}

// Private selector test seam. Never bypass the original focus logic.
func inspectFocus(text string, items []entries.Item, cold bool, anchors ...Anchor) readFocus {
	focus := focusNotes(text, items, anchors...)
	work, excluded := requestedWork(text, len(subjectTerms(text)))
	words := inspectTerms(work, excluded)
	if len(words) == 0 {
		return focus
	}
	pairs := map[[2]string]bool{}
	for x := range rank.ConnectedPairs(work) {
		pairs[x] = true
	}
	for i, it := range items {
		if i < len(focus) && focus[i] != usualRead {
			continue
		}
		e := it.Entry
		if it.Level != "personal" || e.Status != "active" || !e.LearnedTrial() || !learnedProse(e) || e.PackageNotice() || e.FolderMirror() || e.RecentDecision() {
			continue
		}
		if !cold && e.Practice != nil {
			continue
		}
		if postponeInspection(&it, work, words, excluded, pairs) {
			if len(focus) == 0 {
				focus = make(readFocus, len(items))
			}
			focus[i] = laterFolderRead
		}
	}
	return focus
}
