package delivery

import (
	"strings"
	"testing"

	"github.com/mex-memory/mex/native/internal/contract"
)

func changesetProcedure(f *fixture) {
	f.file(".changeset/config.json", "{}\n")
	f.entry(spec{
		id: "mx_changeset1", kind: "procedure", scope: "packages/api/**", evidence: "mined",
		source: "config", ref: ".changeset/config.json", producer: "code-facts", label: "from .changeset/config.json",
		// As repo setup writes it: the line says what the repo does, the text
		// which file to add and when.
		oneLine: "This repo adds a changeset for changes there",
		text:    "Changes under the packages need a changeset. Add one matching `.changeset/*.md` in the same turn.",
		when:    []string{"file:.changeset/*.md"},
		checks: []string{`    - kind: source
      role: complete
      target: {file: ".changeset/config.json"}
      saw: {hash: "sha256:44136fa355b3678a1146ad16f7e8649e94fb4fc21fe77e8310c060f61caaff8a"}
      files: {}
`},
	})
	f.verdict("mx_changeset1", held)
}

// M2: the changeset hint reached no subagent. A subagent gets no prompt that
// could arm it, and Stop checks the main agent only after the subagent is
// done, so the subagent gets a required follow-up at its first edit in the
// area, once. It gets the whole text, which names the file to add: in a live
// run the one line alone ("This repo adds a changeset for changes there") left
// a subagent without a changeset.
func TestSubagentGetsTheRequiredFollowUpAtItsEdit(t *testing.T) {
	const want = "Add one matching `.changeset/*.md` in the same turn."
	for _, agent := range []string{"claude-code", "codex"} {
		t.Run(agent, func(t *testing.T) {
			f := newFixture(t)
			f.agent = agent
			changesetProcedure(f)
			p := f.file("packages/api/src/x.ts", "x\n")
			f.start("startup")
			kind := contract.PostTool
			if agent == "claude-code" {
				kind = contract.PostToolBatch
			}
			// The main agent keeps the Stop check: no hint at every edit.
			if got := f.send(f.event(kind, edit(p, "y"))); strings.Contains(got, "changeset for changes there") || strings.Contains(got, want) {
				t.Fatalf("the main agent got the follow-up at an edit:\n%s", got)
			}
			f.agentID = "a92f9967819918727"
			f.send(f.event(contract.SubagentStart))
			mustHave(t, f.send(f.event(kind, edit(p, "z"))), want)
			if again := f.send(f.event(kind, edit(p, "w"))); strings.Contains(again, "changeset") {
				t.Fatalf("the subagent got it twice:\n%s", again)
			}
		})
	}
}
