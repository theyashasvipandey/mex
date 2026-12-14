package check

import (
	"os"
	"path/filepath"
	"strings"
	"testing"

	"github.com/mex-memory/mex/native/delivery/entries"
)

func TestPackageNoticeBindings(t *testing.T) {
	root := t.TempDir()
	doc, manifest := "pkg/README.md", "pkg/pyproject.toml"
	body, config := "# Library\n\n> Migrating.\n", "[project]\nname='library'\nreadme='README.md'\n"
	code := "pkg/src/part/mod.py"
	write(t, root, doc, body)
	write(t, root, manifest, config)
	write(t, root, code, "pass\n")
	e := &entries.Entry{ID: "mx_deepabc123", Kind: "rule", Status: "active",
		Source: entries.Source{Type: "docs", Ref: doc, Producer: "learn-deeper", Label: "Package migration notice"}}
	e.Checks = append(e.Checks, entries.Check(record(t, root, "source", Complete, map[string]any{"file": doc})))
	for _, key := range []string{"/project/name", "/project/readme"} {
		c := record(t, root, "key", Complete, map[string]any{"file": manifest, "pointer": key})
		e.Checks = append(e.Checks, entries.Check(c))
	}
	current := func(path string) bool { return evaluator(t, root).currentPackage(e, path) }
	if !current(code) || current("pkg/src/part/absent.py") || current("pkg/src/../part.py") || current("other/src/mod.py") {
		t.Fatal("accepted an invalid read or rejected the owning package")
	}
	write(t, root, doc, strings.ReplaceAll(body, "\n", "\r\n"))
	if !current(code) || evaluator(t, root).EvaluateItem(e).Verdict != Held {
		t.Fatal("checkout line endings changed the location")
	}
	write(t, root, doc, "\n"+body)
	if current(code) || evaluator(t, root).EvaluateItem(e).Verdict != Broken {
		t.Fatal("stale line number accepted")
	}
	e.Source.Label = "Ordinary document rule"
	if evaluator(t, root).EvaluateItem(e).Verdict != Held {
		t.Fatal("changed ordinary source semantics")
	}
	e.Source.Label = "Learned, trial. Package migration notice"
	write(t, root, doc, body)
	write(t, root, manifest, config+"\n[tool.changelog]\nfolder='changes'\n")
	if !current(code) || evaluator(t, root).EvaluateItem(e).Verdict != Held {
		t.Fatal("unrelated tooling invalidated the package identity")
	}
	for _, changed := range []string{config + "[project]\n", strings.ReplaceAll(config, "library", "renamed"), strings.ReplaceAll(config, "README", "OTHER")} {
		write(t, root, manifest, changed)
		if current(code) {
			t.Fatal("accepted an invalid package binding")
		}
	}
	write(t, root, manifest, config)
	write(t, root, "pkg/src/part/pyproject.toml", config)
	if current(code) {
		t.Fatal("crossed a nested package")
	}
	if err := os.Remove(filepath.Join(root, "pkg/src/part/pyproject.toml")); err != nil {
		t.Fatal(err)
	}
	e.Checks = e.Checks[:1]
	if current(code) {
		t.Fatal("allowed an unbound manifest")
	}
}
