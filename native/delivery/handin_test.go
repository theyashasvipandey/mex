package delivery

import (
	"database/sql"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"github.com/mex-memory/mex/native/internal/contract"
	_ "modernc.org/sqlite"
)

func processSpec(over spec) spec {
	s := spec{
		id: "mx_review1", kind: "rule", scope: "**", source: "review", evidence: "review",
		producer: "learn-deeper", oneLine: "Add a changelog fragment before you push.",
		ref: "https://github.com/acme/app/pull/4", label: "Learned from 2 PRs, 1 maintainer",
		when: []string{"hand-in:~hand-in"},
	}
	if over.id != "" {
		s.id = over.id
	}
	if over.kind != "" {
		s.kind = over.kind
	}
	if over.scope != "" {
		s.scope = over.scope
	}
	if over.oneLine != "" {
		s.oneLine = over.oneLine
	}
	if over.label != "" {
		s.label = over.label
	}
	if over.fix != "" {
		s.fix = over.fix
	}
	if over.when != nil {
		s.when = over.when
	}
	return s
}

func handIn(f *fixture, command string, files ...string) contract.Reply {
	f.t.Helper()
	env := f.env()
	if len(files) > 0 {
		env.Changed = ChangedLines{}
		for _, file := range files {
			env.Changed[file] = nil
		}
	}
	kind := contract.PreTool
	var tool contract.Tool
	if command == "" {
		kind = contract.Stop
	} else {
		tool = shell(command, "", true)
	}
	return HandIn(f.event(kind, tool), env)
}

func TestHandInShowsAProcessRuleOnceWhenWorkIsHandedIn(t *testing.T) {
	f := newFixture(t)
	f.heldLearned(processSpec(spec{fix: "  fragment()\n", label: "Learned, trial. Learned from 2 PRs, 1 maintainer"}))
	first := handIn(f, "git commit -m save", "src/a.ts")
	if first.Decision != "" {
		t.Fatalf("hand-in denied the command: %+v", first)
	}
	for _, want := range []string{
		"Before you hand this in:",
		"Add a changelog fragment before you push.",
		"Do this instead",
		"(learned, trial)",
		"`mex recall mx_review1`",
		"https://github.com/acme/app/pull/4",
	} {
		if !strings.Contains(first.Context, want) {
			t.Fatalf("missing %q in %q", want, first.Context)
		}
	}
	if again := handIn(f, "git push", "src/a.ts"); again.Context != "" || again.Decision != "" {
		t.Fatalf("shown twice: %+v", again)
	}
}

func TestHandInStaysQuietInTheCasesThatMustNotFire(t *testing.T) {
	t.Run("read-only session", func(t *testing.T) {
		f := newFixture(t)
		f.heldLearned(processSpec(spec{}))
		if reply := handIn(f, "git commit -m save"); reply.Context != "" || reply.Decision != "" {
			t.Fatalf("read-only session was reminded: %+v", reply)
		}
	})
	t.Run("not a hand-in command", func(t *testing.T) {
		f := newFixture(t)
		f.heldLearned(processSpec(spec{}))
		if reply := handIn(f, "npm test", "src/a.ts"); reply.Context != "" {
			t.Fatalf("npm test was a hand-in: %q", reply.Context)
		}
		if reply := handIn(f, "git commit --dry-run", "src/a.ts"); reply.Context != "" {
			t.Fatalf("dry run was a hand-in: %q", reply.Context)
		}
		if reply := handIn(f, "git commit -m save", "src/a.ts"); !strings.Contains(reply.Context, "changelog") {
			t.Fatalf("a real commit after a dry run was not reminded: %q", reply.Context)
		}
	})
	t.Run("chained and cd-prefixed", func(t *testing.T) {
		f := newFixture(t)
		f.heldLearned(processSpec(spec{}))
		if reply := handIn(f, "cd src && git commit -m save", "src/a.ts"); !strings.Contains(reply.Context, "changelog") {
			t.Fatalf("cd-prefixed commit: %q", reply.Context)
		}
	})
	t.Run("wrapped in a shell", func(t *testing.T) {
		for _, command := range []string{
			`bash -lc 'git commit -m save'`,
			`sh -c 'git push'`,
			`pwsh -Command 'gh pr create --title Add'`,
		} {
			f := newFixture(t)
			f.heldLearned(processSpec(spec{}))
			reply := handIn(f, command, "src/a.ts")
			if reply.Decision != "" || !strings.Contains(reply.Context, "changelog") {
				t.Fatalf("%s: %+v", command, reply)
			}
		}
		f := newFixture(t)
		f.heldLearned(processSpec(spec{}))
		if reply := handIn(f, `bash -lc 'npm test'`, "src/a.ts"); reply.Context != "" || reply.Decision != "" {
			t.Fatalf("wrapped npm test was a hand-in: %+v", reply)
		}
		if reply := handIn(f, `bash -lc 'echo git commit'`, "src/a.ts"); reply.Context != "" || reply.Decision != "" {
			t.Fatalf("echo inside a shell was a hand-in: %+v", reply)
		}
	})
	t.Run("untouched scope", func(t *testing.T) {
		f := newFixture(t)
		f.file("docs/guide.md", "guide\n")
		f.heldLearned(processSpec(spec{scope: "docs/guide.md", oneLine: "Update the guide when the command changes."}))
		if reply := handIn(f, "git commit -m save", "src/a.ts"); reply.Context != "" {
			t.Fatalf("untouched scope fired: %q", reply.Context)
		}
		if reply := handIn(f, "git commit -m save", "docs/guide.md"); !strings.Contains(reply.Context, "guide") {
			t.Fatalf("touched scope did not fire: %q", reply.Context)
		}
	})
	t.Run("stale refused and unproven", func(t *testing.T) {
		f := newFixture(t)
		f.heldLearned(processSpec(spec{}))
		f.verdict("mx_review1", changed)
		if reply := handIn(f, "git commit -m save", "src/a.ts"); strings.Contains(reply.Context, "changelog") {
			t.Fatalf("stale rule delivered as true: %q", reply.Context)
		}
		f.heldLearned(processSpec(spec{id: "mx_review2", oneLine: "Target the next branch before you push."}))
		p := filepath.Join(f.root, ".mex", "learned", "mx_review2.md")
		body, err := os.ReadFile(p)
		if err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(p, []byte(strings.Replace(string(body), "status: active", "status: retired", 1)), 0o600); err != nil {
			t.Fatal(err)
		}
		if reply := handIn(f, "git commit -m save", "src/a.ts"); strings.Contains(reply.Context, "next branch") {
			t.Fatalf("retired rule delivered: %q", reply.Context)
		}
		f.entry(processSpec(spec{id: "mx_review3", oneLine: "Write the pull request title in the conventional form."}))
		q := filepath.Join(f.root, ".mex", "learned", "mx_review3.md")
		raw, err := os.ReadFile(q)
		if err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(q, []byte(strings.Replace(string(raw), "status: active", "status: proposed", 1)), 0o600); err != nil {
			t.Fatal(err)
		}
		if reply := handIn(f, "git commit -m save", "src/a.ts"); strings.Contains(reply.Context, "conventional") || strings.Contains(reply.Context, "changelog") {
			t.Fatalf("unaccepted or stale rule delivered: %q", reply.Context)
		}
	})
	t.Run("noise", func(t *testing.T) {
		f := newFixture(t)
		f.heldLearned(processSpec(spec{}))
		db, err := sql.Open("sqlite", filepath.Join(f.dir, "record.db"))
		if err != nil {
			t.Fatal(err)
		}
		defer db.Close()
		_, err = db.Exec(`CREATE TABLE settings (scope TEXT, key TEXT, value TEXT, PRIMARY KEY(scope, key)); INSERT INTO settings VALUES ('project','learning.noise.mx_review1','{"stops":20,"ignored":3,"at":"2026-11-23T00:00:00Z"}')`)
		if err != nil {
			t.Fatal(err)
		}
		if reply := handIn(f, "git commit -m save", "src/a.ts"); strings.Contains(reply.Context, "changelog") {
			t.Fatalf("noisy rule delivered: %q", reply.Context)
		}
	})
	t.Run("code pattern is not a process reminder", func(t *testing.T) {
		f := newFixture(t)
		f.heldLearned(processSpec(spec{oneLine: "Don't commit the generated client.", when: []string{"anti:generatedClient()"}}))
		if reply := handIn(f, "git commit -m save", "src/a.ts"); reply.Context != "" {
			t.Fatalf("code rule delivered at hand-in: %q", reply.Context)
		}
	})
	t.Run("file follow-up stays off", func(t *testing.T) {
		f := newFixture(t)
		t.Setenv("MEX_LEARNED_FOLLOWUPS", "")
		f.heldLearned(processSpec(spec{kind: "procedure", oneLine: "This repo adds a changeset for changes there", when: []string{"file:.changeset/*.md"}}))
		if reply := handIn(f, "git commit -m save", "src/a.ts"); reply.Context != "" || reply.Decision != "" {
			t.Fatalf("file follow-up came through hand-in: %+v", reply)
		}
	})
}

func TestHandInUsesSavedProcessWordingAndSkipsAMetObligation(t *testing.T) {
	t.Run("saved rule without a marker", func(t *testing.T) {
		f := newFixture(t)
		f.heldLearned(processSpec(spec{when: []string{}}))
		if reply := handIn(f, "npm test && git commit -m save", "src/a.ts"); !strings.Contains(reply.Context, "changelog") {
			t.Fatalf("unmarked process rule was not eligible: %q", reply.Context)
		}
	})
	t.Run("changelog already added", func(t *testing.T) {
		f := newFixture(t)
		f.heldLearned(processSpec(spec{oneLine: "Add a fragment in `.changes/notes.md`."}))
		if reply := handIn(f, "git commit -m save", ".changes/notes.md"); reply.Context != "" {
			t.Fatalf("met obligation repeated: %q", reply.Context)
		}
		if reply := handIn(f, "git push", "src/a.ts"); reply.Context != "" {
			t.Fatalf("met obligation repeated on the next hand-in: %q", reply.Context)
		}
	})
	t.Run("command already ran", func(t *testing.T) {
		f := newFixture(t)
		f.heldLearned(processSpec(spec{oneLine: "Run `npm test` before you push."}))
		db, err := sql.Open("sqlite", filepath.Join(f.dir, "hooks.db"))
		if err != nil {
			t.Fatal(err)
		}
		defer db.Close()
		if _, err := db.Exec(`INSERT INTO journal(session_id,ts,kind,text,exit_code,marks) VALUES(?,?,?,?,?,?)`, f.session, f.now.Format(time.RFC3339Nano), "command", "npm test", 0, ""); err != nil {
			t.Fatal(err)
		}
		if reply := handIn(f, "git commit -m save", "src/a.ts"); reply.Context != "" {
			t.Fatalf("ran command was repeated: %q", reply.Context)
		}
	})
	t.Run("uncheckable obligation is still said once", func(t *testing.T) {
		f := newFixture(t)
		f.heldLearned(processSpec(spec{oneLine: "Target the next branch before you push."}))
		if reply := handIn(f, "git commit -m save", "src/a.ts"); !strings.Contains(reply.Context, "next branch") {
			t.Fatalf("uncheckable rule was hidden: %q", reply.Context)
		}
	})
}

func TestHandInStopRemindsWithoutBlocking(t *testing.T) {
	f := newFixture(t)
	t.Setenv("MEX_LEARNED_FOLLOWUPS", "")
	f.heldLearned(processSpec(spec{}))
	stop := handIn(f, "", "src/a.ts")
	if stop.Decision != "" {
		t.Fatalf("stop blocked: %+v", stop)
	}
	if !strings.Contains(stop.Context, "changelog") {
		t.Fatalf("stop missed the rule: %q", stop.Context)
	}
	if again := handIn(f, "", "src/a.ts"); again.Context != "" || again.Decision != "" {
		t.Fatalf("stop repeated: %+v", again)
	}
	quiet := newFixture(t)
	quiet.heldLearned(processSpec(spec{}))
	if reply := handIn(quiet, ""); reply.Context != "" {
		t.Fatalf("read-only stop fired: %q", reply.Context)
	}
	hidden := newFixture(t)
	hidden.heldLearned(processSpec(spec{}))
	env := hidden.env()
	env.NoContext = true
	env.Changed = ChangedLines{"src/a.ts": nil}
	if reply := HandIn(hidden.event(contract.PreTool, shell("git commit -m save", "", true)), env); reply.Context != "" {
		t.Fatalf("a host that drops context was marked: %q", reply.Context)
	}
	if reply := handIn(hidden, "git commit -m save", "src/a.ts"); !strings.Contains(reply.Context, "changelog") {
		t.Fatalf("the rule was marked shown even though the host dropped it: %q", reply.Context)
	}
}

func TestHandInMissesStayCheap(t *testing.T) {
	f := newFixture(t)
	f.heldLearned(processSpec(spec{}))
	env := f.env()
	env.Changed = ChangedLines{"src/a.ts": nil}
	miss := f.event(contract.PreTool, shell("npm test", "", true))
	start := time.Now()
	for i := 0; i < 2000; i++ {
		if reply := HandIn(miss, env); reply.Context != "" || reply.Decision != "" {
			t.Fatalf("miss %d fired: %+v", i, reply)
		}
	}
	misses := time.Since(start)
	hit := f.event(contract.PreTool, shell("git commit -m save", "", true))
	start = time.Now()
	one := HandIn(hit, env)
	hitTime := time.Since(start)
	if !strings.Contains(one.Context, "changelog") {
		t.Fatalf("the timed hand-in missed the rule: %q", one.Context)
	}
	// A miss returns before the snapshot. Two thousand of them stay cheaper
	// than one real hand-in, with room for a noisy machine.
	if misses > hitTime*5 && misses > 100*time.Millisecond {
		t.Fatalf("non-hand-in path %s was not cheaper than one hand-in %s", misses, hitTime)
	}
}
