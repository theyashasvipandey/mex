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
