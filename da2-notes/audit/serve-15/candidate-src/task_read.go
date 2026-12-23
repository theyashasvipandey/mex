package delivery

import (
	"bytes"
	"crypto/sha256"
	"encoding/binary"
	"io"
	"os"
	"path/filepath"
	"strings"
	"time"

	"github.com/mex-memory/mex/native/capture"
	"github.com/mex-memory/mex/native/delivery/entries"
	"github.com/mex-memory/mex/native/delivery/rank"
	"github.com/mex-memory/mex/native/index/shift"
	"github.com/mex-memory/mex/native/internal/contract"
	"github.com/mex-memory/mex/native/internal/safefile"
	"github.com/mex-memory/mex/native/record/place"
)

// A hook runs in a fresh process. Carry the decision about each existing
// note, never the prompt, its words or a searchable digest of those words.
// This is a short-lived hint for successful reads. No receipt, coverage,
// truth, edit, or permission decision can be made from it.
type readFocus []byte

const (
	usualRead byte = iota
	laterRead
	namedRead
	creationRead
	guideRead
	maxFocusNotes = 2048
	focusAge      = 15 * time.Minute
)

func focusFile(ev contract.Event, env Environment) string {
	if ev.SessionID == "" || ev.ProjectID == "" || ev.Checkout == "" || env.RecordDirectory == "" || ev.AgentID != "" {
		return ""
	}
	key := strings.Join([]string{ev.Agent, ev.SessionID, ev.ProjectID, ev.Checkout}, "\x00")
	return filepath.Join(env.RecordDirectory, "read-focus-"+place.ShortHash(key))
}

// Bind positions to the actual note revisions. The full and lightweight
// snapshots use the same identities. Reordered or changed notes invalidate
// the hint, as does a damaged file.
func focusDigest(items []entries.Item, data []byte) []byte {
	h := sha256.New()
	h.Write(data)
	for _, it := range items {
		io.WriteString(h, it.Entry.ID+"\x00"+it.Level+"\x00"+it.Hash+"\n")
	}
	return h.Sum(nil)
}

func rememberFocus(ev contract.Event, env Environment, snap *entries.Snapshot) {
	file := focusFile(ev, env)
	if file == "" {
		return
	}
	var focused readFocus
	if snap != nil && len(snap.Items) <= maxFocusNotes && ev.Prompt != nil && ev.Prompt.Typed && !capture.Pasted(ev.Prompt.Text) && !rank.Machine(ev.Prompt.Text) {
		focused = focusNotes(ev.Prompt.Text, snap.Items)
	}
	if len(focused) == 0 {
		_ = os.Remove(file)
		return
	}
	data := binary.LittleEndian.AppendUint64(nil, uint64(env.Now.Unix()))
	data = append(data, focused...)
	data = append(data, focusDigest(snap.Items, data)...)
	f, err := os.CreateTemp(env.RecordDirectory, ".read-focus-*")
	if err != nil {
		_ = os.Remove(file)
		return
	}
	_, werr := f.Write(data)
	if f.Close() != nil || werr != nil || os.Rename(f.Name(), file) != nil {
		_ = os.Remove(f.Name())
		_ = os.Remove(file)
	}
}

func loadFocus(ev contract.Event, env Environment, snap *entries.Snapshot) readFocus {
	file := focusFile(ev, env)
	if file == "" || len(snap.Items) > maxFocusNotes || !safefile.Regular(file) {
		return nil
	}
	f, err := os.Open(file)
	if err != nil {
		return nil
	}
	defer f.Close()
	n := 8 + len(snap.Items)
	b, err := io.ReadAll(io.LimitReader(f, int64(n+sha256.Size+1)))
	if err != nil || len(b) != n+sha256.Size {
		return nil
	}
	then := time.Unix(int64(binary.LittleEndian.Uint64(b)), 0)
	if then.After(env.Now) || env.Now.Sub(then) > focusAge || !bytes.Equal(b[n:], focusDigest(snap.Items, b[:n])) {
		return nil
	}
	return b[8:n]
}

// Request verbs, paths, and generic descriptions of a change do not identify
// the affected behavior. Use the same identifier splitting as recall.
func subjectTerms(text string) map[string]bool {
	terms := map[string]bool{}
	for _, word := range rank.Tokens(trialSubjectPath().ReplaceAllString(text, ",")) {
		if genericTrialTerm(word) {
			continue
		}
		switch word {
		case "creat", "implement", "implementation", "improv", "support", "introduc", "adjust", "ensur", "allow", "decid", "handl", "review", "keep", "project", "current", "function", "method", "class", "test", "help", "need", "want", "issu", "bug", "problem", "continu", "again", "correct", "small":
			continue
		}
		terms[word] = true
	}
	return terms
}

var newComponent = lazy(`(?i)\b(?:add(?:ing)?|creat(?:e|ing)|introduc(?:e|ing)|implement(?:ing)?)\b`)
var createInstruction = lazy(`(?i)^(?:to |when )?(?:add(?:ing)?|creat(?:e|ing)|introduc(?:e|ing)|implement(?:ing)?)\b`)
var submissionQuestion = lazy(`(?i)\b(?:contribut(?:e|ing|or|ion)s?|(?:submi(?:t|tting|ssion)|open(?:ing)?)\s+(?:a[n]? |the |my )?(?:pr|pull request|patch|proposal|issue|change))\b`)
var submissionInstruction = lazy(`(?i)\b(?:open|submit|propose|file|creat(?:e|ing))\b.{0,56}\b(?:issue|proposal|pull request|pr)\b`)
var contributionFile = lazy(`(?i)(?:^|/)contributing(?:\.(?:md|mdx|rst|txt))?$`)

// Only an explicit, documented destination can bridge directories. For
// instance, adding a driver can start with a read of the registry, before
// opening an implementation under drivers/. Both the question and the
// actual read must independently identify that component.
func destination(e *entries.Entry) string {
	if e.Source.Type != "docs" || len(e.When) != 0 || len(e.Scope) != 1 || !createInstruction().MatchString(e.OneLine) {
		return ""
	}
	dir, ok := strings.CutSuffix(e.Scope[0], "/**")
	if !ok || strings.ContainsAny(dir, "*?[]{}") || !strings.Contains(e.OneLine, "\x60"+dir+"/") {
		return ""
	}
	subject, _, ok := strings.Cut(e.OneLine, ", ")
	if !ok {
		return ""
	}
	terms := subjectTerms(subject)
	words := rank.Tokens(filepath.Base(dir))
	if len(words) != 1 || !terms[words[0]] || len(words[0]) < 4 {
		return ""
	}
	return words[0]
}

// "Add metrics to a driver" is not a request to create a driver.
func addingDestination(text, word string) bool {
	if word == "" {
		return false
	}
	for _, at := range newComponent().FindAllStringIndex(text, 8) {
		before := strings.ToLower(strings.TrimSpace(text[:at[0]]))
		if strings.HasSuffix(before, "not") || strings.HasSuffix(before, "n't") || strings.HasSuffix(before, "avoid") {
			continue
		}
		phrase := strings.ToLower(boundedText(text[at[1]:], 100))
		phrase = strings.TrimPrefix(strings.TrimSpace(phrase), "support for ")
		phrase, _, _ = strings.Cut(phrase, ".")
		for i, token := range strings.Fields(phrase) {
			if i > 4 || token == "to" || token == "for" || token == "in" || token == "on" || token == "with" || token == "and" {
				break
			}
			if contains(rank.Tokens(token), word) {
				return true
			}
		}
	}
	return false
}

func focusNotes(text string, items []entries.Item) readFocus {
	words := subjectTerms(text)
	if len(words) < 2 && !newComponent().MatchString(text) && !submissionQuestion().MatchString(text) {
		return nil
	}
	var out readFocus
	adding := newComponent().MatchString(text)
	asking := submissionQuestion().MatchString(text)
	phrases := map[[2]string]bool{}
	for pair := range rank.ConnectedPairs(text) {
		if words[pair[0]] && words[pair[1]] {
			phrases[pair] = true
		}
	}
	for i, it := range items {
		e := it.Entry
		if it.Level != "personal" || !e.LearnedTrial() || !learnedProse(e) || e.RecentDecision() || e.PackageNotice() || e.FolderMirror() {
			continue
		}
		action := usualRead
		switch {
		case e.Source.Type == "docs" && contributionFile().MatchString(e.Source.Ref) && asking && submissionInstruction().MatchString(e.OneLine):
			action = guideRead
		case e.Source.Type == "docs" && adding && addingDestination(text, destination(e)):
			action = creationRead
		case e.Source.Type == "review" && len(e.When) == 0 && !it.HasPractice && e.Practice == nil && !processRule(e):
			clause, _, ok := strings.Cut(e.OneLine, ", ")
			if !ok || !strings.HasPrefix(clause, "When ") || strings.Count(clause, "\x60")%2 != 0 {
				continue
			}
			// A location can identify the file without identifying the task.
			// "When updating fee calculations in billing" concerns fees.
			topic := trialFileKind().ReplaceAllString(clause, ",")
			if head, _, ok := strings.Cut(topic, " in "); ok && len(subjectTerms(head)) >= 2 {
				topic = head
			}
			subject := subjectTerms(topic)
			if len(subject) == 0 {
				continue
			}
			shared := 0
			var match string
			for term := range subject {
				if words[term] {
					match = term
					shared++
				}
			}
			switch {
			case shared >= 2 || shared == 1 && len(subject) == 1:
				action = namedRead
			case asksAboutAction(text, e.OneLine, phrases):
				// An explicit request about the recommended action still
				// deserves the ordinary file check, even if it omits "when".
			case len(words) >= 2 && shared == 0:
				action = laterRead
			case len(words) >= 2 && shared == 1:
				// The only shared term may name the whole module. Do not
				// discard an independent match because another word in the
				// condition happens to occur in the read path.
				for _, scope := range e.Scope {
					if contains(rank.Tokens(scope), match) {
						action = laterRead
						break
					}
				}
			}
		}
		if action != usualRead {
			if out == nil {
				out = make(readFocus, len(items))
			}
			out[i] = action
		}
	}
	return out
}

func asksAboutAction(text, claim string, phrases map[[2]string]bool) bool {
	_, advice, _ := strings.Cut(claim, ", ")
	for pair := range rank.ConnectedPairs(advice) {
		if phrases[pair] {
			return true
		}
	}
	for _, name := range backticked(advice) {
		if len(name) >= 3 && trialSymbol().MatchString(name) && containsSymbol(text, name) {
			return true
		}
	}
	return false
}

// This check never widens a code rule or changes an edit. Recognition of
// a requested topic can bring a scoped trial to a successful partial read.
// Keep repository-wide rules tied to evidence in the code.
func (f readFocus) applies(i int, it *entries.Item, v toolView, normal bool, broad func(*entries.Entry) bool) bool {
	if i >= len(f) || f[i] == usualRead || v.name != contract.ToolRead || v.subagent || v.output == nil ||
		strings.TrimSpace(boundedText(v.output.Text, 16384)) == "" {
		return normal
	}
	e := it.Entry
	switch f[i] {
	case laterRead:
		return false
	case namedRead:
		return normal || !shift.DocumentationPath(v.rel) && inScope(it, v.rel) && !broad(e)
	case creationRead:
		if normal || shift.DocumentationPath(v.rel) {
			return normal
		}
		word := destination(e)
		for _, w := range rank.Tokens(v.rel) {
			if word == w {
				return true
			}
		}
	case guideRead:
		return normal || v.rel == e.Source.Ref && inScope(it, v.rel) && (len(e.When) == 0 || len(e.When) == 1 && markedHandIn(e))
	}
	return normal
}
