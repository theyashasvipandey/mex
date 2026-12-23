package delivery

import (
	"strings"

	"github.com/mex-memory/mex/native/delivery/entries"
	"github.com/mex-memory/mex/native/delivery/rank"
)

// An explanation of existing behavior can explicitly set another subject
// aside. Require a separate exclusion. A vague question, request for advice
// or additional instruction is not enough to defer a review.
var inspectionLead = lazy(`(?i)^(?:(?:can|could|would) you\s+)?(?:please\s+)?(?:(?:explain|describe|trace|walk me through|help me understand)\b|(?:how|what|why|when|where|which)\s+(?:does|do|did|is|are|was|were|happens?)\b)`)
var inspectionBoundary = lazy(`(?i)[.?!]\s+(?:please\s+)?`)
var inspectionWithout = lazy(`(?i)\s+without\s+(?:changing|modifying|altering|touching|editing)\s+`)
var inspectionOtherRequest = lazy(`(?i)^\s*[a-z]{3,}ing\s|[?!;\n]|\.\s|\b(?:i|we|then|should|would|could|recommend|suggest|please|instead|best|how to|conventions?|rules?|polic(?:y|ies))\b|\b(?:and|but|also)\s+(?:add|fix|change|update|replace|modify|implement|check|make|keep|explain|describe|trace)\b`)
var inspectionContainer = lazy(`(?i)\b(?:in|within|inside|of) (?:this|that|the current) (?:class|file|directory|function|module|package|method|folder|component)\b`)

type inspection struct {
	work             string
	direct, excluded map[string]bool
	phrases          map[[2]string]bool
}

func inspectionRequest(text string, terms int) *inspection {
	if len(text) > 1024 || terms < 4 {
		return nil
	}
	lead := inspectionLead().FindStringIndex(text)
	if lead == nil {
		return nil
	}
	// Normalize polite questions locally. Ordinary change requests use
	// the original exclusion parser and their original wording.
	question := inspectionBoundary().ReplaceAllString(text[lead[1]:], ". ")
	question = inspectionWithout().ReplaceAllString(question, " without changing ")
	work, excluded := requestedWork(question, terms)
	if len(excluded) == 0 || inspectionOtherRequest().MatchString(work) {
		return nil
	}

	// A fragment of an identifier or the phrase "in this class" doesn't
	// by itself name the question. Preserve whole symbols and phrases.
	plain := inspectionContainer().ReplaceAllString(work, ",")
	direct := subjectTerms(strings.ReplaceAll(strings.ToLower(plain), "_", ""))
	if len(direct) < 4 {
		return nil
	}
	pairs := map[[2]string]bool{}
	for pair := range rank.ConnectedPairs(work) {
		pairs[pair] = true
	}
	return &inspection{work: work, direct: direct, excluded: excluded, phrases: pairs}
}

// Apply only to untriggered, personal trial rules in simple directory
// or repository scopes. A single direct topic word preserves eligibility.
func (q *inspection) excludes(it *entries.Item) bool {
	e := it.Entry
	if e.Kind != "rule" || e.Source.Type != "review" || len(e.When) != 0 || len(e.Aliases) != 0 || strings.HasPrefix(e.OneLine, "When ") || processRule(e) || e.VersionPinned() {
		return false
	}
	if (it.HasPractice || e.Practice != nil) && !it.OnlyUncheckedPractice() {
		return false
	}
	if !folderScopes(e) && !(len(e.Scope) == 1 && e.Scope[0] == "**") {
		return false
	}
	if namesSymbol(q.work, e.OneLine) {
		return false
	}
	if _, ok := sharedPhrase(e.OneLine, q.phrases); ok {
		return false
	}
	subject := subjectTerms(e.OneLine)
	if len(subject) < 3 || shortPlural(subject, q.direct) || shortPlural(q.direct, subject) {
		return false
	}
	omitted := false
	for term := range subject {
		if q.direct[term] {
			return false
		}
		omitted = omitted || q.excluded[term]
	}
	return omitted
}
