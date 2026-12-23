package delivery

import (
	"github.com/mex-memory/mex/native/delivery/entries"
	"github.com/mex-memory/mex/native/internal/contract"
	"strings"
	"testing"
)

func TestPrivateReviewGuards(t *testing.T) {
	const line = "When adding unit tests to a package, use the common runner."
	const prompt = "Our widget needs a unit-test command. Which executable should we use in this package?"
	const claim = "When choosing the billing report format, preserve the currency code."
	const doc = "When a documentation page title exceeds the menu width, use a short menu label."
	const docAsk = "Update the documentation page title, keeping its menu label short."
	const question = "Please fix the billing report format. Which keyboard shortcuts can switch panes?"
	const raw = "{\"example\":{\"scripts\":{\"run\":\"test\"}}}"
	const scripts = "{\"scripts\":{\"run\":\"test\"}}"
	for _, host := range []string{"claude-code", "codex"} {
		for _, tc := range []struct {
			name, policy, task, filename, before, cmd, out, after string
			expected                                              bool
		}{
			{"manifest-pipe", line, prompt, "package.json", raw, "cat lib/package.json | jq '.example'", scripts, scripts, false},
			{"manifest-literal", line, prompt, "package.json", "{\"Scripts\":{\"run\":\"test\"}}", "", "", scripts, false},
			{"manifest-valid", line, prompt, "package.json", scripts, "", "", scripts, true},
			{"manifest-other", line, prompt, "helper.js", "const foo=1", "", "", scripts, false},
			{"metadata-other", doc, docAsk, "helper.js", "const foo=1", "", "", "---\ntitle: Start\n---\n", false},
			{"question-separate", claim, question, "report.go", "func billingReportFormat(){}", "", "", "", true},
			{"question-direct", claim, "Please fix the billing report format.", "report.go", "func billingReportFormat(){}", "", "", "", true},
		} {
			t.Run(host+"/"+tc.name, func(t *testing.T) {
				f := newFixture(t)
				f.agent = host
				f.heldLearned(spec{id: "mx_scoped011", kind: "rule", level: "personal", scope: "lib/**", source: "review", evidence: "review", producer: "learn-deeper", label: "Learned, trial. Learned from 1 PR", oneLine: tc.policy})
				f.start("startup")
				open := func(name, original, cmd, out string) contract.Tool {
					path := f.file("lib/"+name, original)
					if cmd != "" {
						return shell(cmd, out, true)
					}
					if host == "codex" {
						return shell("cat lib/"+name, original, true)
					}
					return read(path, original)
				}
				tool := open(tc.filename, tc.before, tc.cmd, tc.out)
				f.task(tc.task)
				got := f.send(f.event(postKind(host), tool))
				e := &entries.Entry{Kind: "rule", Status: "active", Scope: []string{"lib/**"}, OneLine: tc.policy, Source: entries.Source{Type: "review", Producer: "learn-deeper", Label: "Learned, trial. Learned from 1 PR"}}
				focus := focusNotes(tc.task, []entries.Item{{Entry: e, Level: "personal"}})
				seen := strings.Contains(got, tc.policy)
				then := false
				if tc.after != "" {
					name := "widget/package.json"
					if tc.policy == doc {
						name = "docs.md"
					}
					then = strings.Contains(f.send(f.event(postKind(host), open(name, tc.after, "", ""))), tc.policy)
				}
				t.Logf("action=%v first=%v on valid read later=%v", focus, seen, then)
				if seen != tc.expected || tc.after != "" && !tc.expected && !then {
					t.Errorf("wrong first/second read")
				}
			})
		}
	}
}
