package brief

import (
	"crypto/sha256"
	"database/sql"
	"encoding/hex"
	"fmt"
	"os"
	"path/filepath"
	"strings"
	"testing"

	"github.com/mex-memory/mex/native/delivery/entries"
	"github.com/mex-memory/mex/native/record"
)

const startFollowed = `  practice:
    verdict: followed
    form: pr-title
    n: 10
    follows: 9
    newest: 10
    prs: [10, 9, 8, 7, 6, 5, 4, 3, 2, 1]
    until: "2026-05-01T00:00:00.000Z"
    check:
      form: pr-title
      pattern: "."
`

const startMissed = `  practice:
    verdict: not-followed
    form: base-branch
    n: 100
    follows: 0
    newest: 10
    prs: [10, 9, 8, 7, 6, 5, 4, 3, 2, 1]
    until: "2026-05-01T00:00:00.000Z"
    check:
      form: base-branch
      base: {pattern: "^dev"}
`

func TestCheckedStartRulesSkipsARuleTheTeamDoesNotFollow(t *testing.T) {
	root := t.TempDir()
	home := t.TempDir()
	if err := os.WriteFile(filepath.Join(root, "policy.json"), []byte(`{"active":true}`), 0o600); err != nil {
		t.Fatal(err)
	}
	id := "mx_deep" + strings.Repeat("d", 32)
	line := "Target the development branch."
	write := func(practice string) *entries.Entry {
		t.Helper()
		body := fmt.Sprintf("---\nmex:\n  id: %s\n  kind: rule\n  scope: [\"**\"]\n  source: {type: docs, ref: README.md, producer: learn-deeper}\n  evidence: docs\n  one_line: %q\n  checks:\n    - kind: key\n      role: complete\n      target: {file: policy.json, pointer: /active}\n      saw: {value: true}\n      files: {}\n%s  status: active\n  created: 2026-11-15\n---\n%s\n", id, line, practice, line)
		entry, err := entries.Parse([]byte(body))
		if err != nil {
			t.Fatal(err)
		}
		return entry
	}
	sum := sha256.Sum256([]byte(line + "\x00**"))
	db, err := sql.Open("sqlite", filepath.Join(home, "record.db"))
	if err != nil {
		t.Fatal(err)
	}
	plan := fmt.Sprintf(`[{"ID":%q,"Level":"team","Claim":%q}]`, id, hex.EncodeToString(sum[:]))
	if _, err := db.Exec(`CREATE TABLE settings (scope TEXT, key TEXT, value TEXT, PRIMARY KEY(scope, key))`); err != nil {
		t.Fatal(err)
	}
	if _, err := db.Exec(`PRAGMA user_version = 9`); err != nil {
		t.Fatal(err)
	}
	if _, err := db.Exec(`INSERT INTO settings VALUES ('project', 'learning.alwaysOn', 'true'), (?, 'native.learned-start.v1', ?)`, "checkout:"+root, plan); err != nil {
		t.Fatal(err)
	}
	if err := db.Close(); err != nil {
		t.Fatal(err)
	}
	reader, err := record.OpenRecord(record.Location{Record: filepath.Join(home, "record.db")})
	if err != nil {
		t.Fatal(err)
	}
	defer reader.Close()
	opts := Options{Checkout: root, MexHome: home, ProjectID: "project"}
	itemFor := func(c candidate, _ string) Item {
		return Item{ID: c.entry.ID, Line: c.entry.OneLine, Tokens: 8, Level: c.level}
	}
	available := func(candidate) bool { return true }
	show := func(practice string) []Item {
		t.Helper()
		candidates := map[string][]candidate{id: {{entry: write(practice), level: "team", hash: "h"}}}
		return checkedStartRules(opts, home, reader, candidates, available, itemFor)
	}
	if got := show(startFollowed); len(got) != 1 || got[0].Line != line {
		t.Fatalf("a followed rule was not in the opening brief: %+v", got)
	}
	if got := show(startMissed); len(got) != 0 {
		t.Fatalf("a rule the team does not follow was still in the opening brief: %+v", got)
	}
}
