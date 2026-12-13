package delivery

import (
	"strings"
	"testing"

	"github.com/mex-memory/mex/native/internal/contract"
)

func TestBroadTrialWaitsForNamedCode(t *testing.T) {
	for _, agent := range []string{"claude-code", "codex"} {
		t.Run(agent, func(t *testing.T) {
			f := newFixture(t)
			f.agent = agent
			const claim = "Use `safeLookup` instead of `rawLookup`."
			f.heldLearned(spec{id: "mx_review1", kind: "rule", scope: "**", source: "review", evidence: "review", producer: "learn-deeper", label: "Learned, trial. Learned from 1 PR", oneLine: claim})
			p := f.file("src/a.ts", "rawLookup(value)")
			f.start("startup")
			send := func(body string) string {
				var tool contract.Tool
				if agent == "codex" {
					tool = shell("cat src/a.ts", body, true)
				} else {
					tool = read(p, body)
				}
				return f.send(f.event(postKind(agent), tool))
			}
			if got := send("rawLookupOther(value) + δrawLookup(value) + rawLookup$() + RAWLOOKUP()"); strings.Contains(got, claim) {
				t.Errorf("unrelated read consumed the rule: %s", got)
			}
			if got := send("rawLookup(value)"); !strings.Contains(got, claim) || !strings.Contains(got, "trial") {
				t.Errorf("matching read missing trial: %s", got)
			}
			if got := send("rawLookup(value)"); strings.Contains(got, claim) {
				t.Errorf("rule repeated: %s", got)
			}
		})
	}
}

func TestScopedTrialKeepsLabelWithoutNamedCode(t *testing.T) {
	f := newFixture(t)
	const claim = "Use `safeLookup` for this adapter."
	f.heldLearned(spec{id: "mx_review1", kind: "rule", scope: "src/adapter/**", source: "review", evidence: "review", producer: "learn-deeper", label: "Learned, trial. Learned from 1 PR", oneLine: claim})
	p := f.file("src/adapter/index.ts", "export {}")
	f.start("startup")
	got := f.send(f.event(contract.PostToolBatch, read(p, "export {}")))
	mustHave(t, got, claim, "trial")
}

func TestRepoTrialNeedsRelevantTouch(t *testing.T) {
	for _, tc := range []struct{ line, related string }{
		{"Never call `OldWriter(strict=true)` from workers.", "w := OldWriter(strict=false)"},
		{"Use `lib.safe` for this operation.", "lib.safe(args)"},
		{"Run integration tests with isolated databases.", "func integrationTests() { }"},
	} {
		t.Run(tc.line, func(t *testing.T) {
			f := newFixture(t)
			f.heldLearned(spec{id: "mx_review1", kind: "rule", scope: "**", source: "review", evidence: "review", producer: "learn-deeper", label: "Learned, trial. Learned from 1 PR", oneLine: tc.line})
			p := f.file("src/a.ts", tc.related)
			f.start("startup")
			if got := f.send(f.event(contract.PostToolBatch, read(p, "export const thing = 2"))); strings.Contains(got, tc.line) {
				t.Errorf("unrelated read: %s", got)
			}
			mustHave(t, f.send(f.event(contract.PostToolBatch, read(p, tc.related))), tc.line)
		})
	}
}

func TestHandInBoundsUnconfirmedRemindersAndKeepsStrongRule(t *testing.T) {
	f := newFixture(t)
	for _, id := range []string{"mx_trial1", "mx_trial2", "mx_trial3"} {
		f.heldLearned(processSpec(spec{id: id, label: "Learned, trial. Learned from 1 PR", oneLine: "Add a changelog for " + id + " before you push.", practice: uncheckedPracticeYAML}))
	}
	f.heldLearned(processSpec(spec{id: "mx_strong", oneLine: "Sign commits before you push."}))
	first := handInOn(f, denying(f), "git commit -m save", "src/a.ts")
	if first.Decision != contract.Deny || !strings.Contains(first.Reason, "Sign commits") || strings.Count(first.Context, "(learned, trial)") != 1 {
		t.Fatalf("first reminder: %+v", first)
	}
	second := handInOn(f, denying(f), "git push", "src/a.ts")
	if second.Decision != "" || second.Context == first.Context || strings.Count(second.Context, "(learned, trial)") != 1 {
		t.Fatalf("next reminder: %+v", second)
	}
}

func TestRepoTrialNeedsConnectedEvidence(t *testing.T) {
	for _, tc := range []struct{ claim, unrelated, related string }{
		{"For the custom release build, run `compiler build archive --cpu=arm --release`.", "package compiler\nfunc build() { release := 1 }", "compiler build archive --cpu=arm --release"},
		{"Use isolated integration tests for the new adapter.", "integration.NewHandler()\nfunc testsForEverything() {}", "func integrationTests() {}"},
	} {
		f := newFixture(t)
		f.heldLearned(spec{id: "mx_review1", kind: "rule", scope: "**", source: "review", evidence: "review", producer: "learn-deeper", label: "Learned, trial. Learned from 1 PR", oneLine: tc.claim})
		p := f.file("src/a.go", tc.related)
		f.start("startup")
		if got := f.send(f.event(contract.PostToolBatch, read(p, tc.unrelated))); strings.Contains(got, tc.claim) {
			t.Errorf("shared words spent a trial: %s", got)
		}
		mustHave(t, f.send(f.event(contract.PostToolBatch, read(p, tc.related))), tc.claim)
	}
}
