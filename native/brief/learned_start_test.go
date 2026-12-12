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

func TestCheckedStartRulesEligibility(t *testing.T) {
	root := t.TempDir()
	home := t.TempDir()
	if err := os.WriteFile(filepath.Join(root, "policy.json"), []byte(`{"active":true}`), 0o600); err != nil {
		t.Fatal(err)
	}
	if err := os.Mkdir(filepath.Join(root, "src"), 0o700); err != nil {
		t.Fatal(err)
	}
	id := "mx_deep" + strings.Repeat("d", 32)
	write := func(line, scope, practice, when string) *entries.Entry {
		t.Helper()
		body := fmt.Sprintf("---\nmex:\n  id: %s\n  kind: rule\n  scope: [%s]\n  source: {type: docs, ref: README.md, producer: learn-deeper}\n  evidence: docs\n  one_line: %q\n  checks:\n    - kind: key\n      role: complete\n      target: {file: policy.json, pointer: /active}\n      saw: {value: true}\n      files: {}\n%s%s  status: active\n  created: 2026-11-15\n---\n%s\n", id, scope, line, practice, when, line)
		entry, err := entries.Parse([]byte(body))
		if err != nil {
			t.Fatal(err)
		}
		return entry
	}
	db, err := sql.Open("sqlite", filepath.Join(home, "record.db"))
	if err != nil {
		t.Fatal(err)
	}
	defer db.Close()
	if _, err := db.Exec(`CREATE TABLE settings (scope TEXT, key TEXT, value TEXT, PRIMARY KEY(scope, key))`); err != nil {
		t.Fatal(err)
	}
	if _, err := db.Exec(`PRAGMA user_version = 9`); err != nil {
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
	const line = "Target the development branch."
	for _, tc := range []struct {
		name, setting, claim, scope, practice, when string
		want                                        bool
	}{
		{name: "default on", want: true},
		{name: "explicit off", setting: "false"},
		{name: "followed", setting: "true", practice: startFollowed, want: true},
		{name: "not followed", setting: "true", practice: startMissed},
		{name: "version pinned", setting: "true", claim: "Target `4.2` for bug fixes.", practice: startFollowed},
		{name: "file type", setting: "true", scope: `"**/*.go"`},
		{name: "extension group", setting: "true", scope: `"**/*.{ts,tsx}"`},
		{name: "mixed", setting: "true", scope: `"**", "src/**"`},
		{name: "folder area", setting: "true", scope: `"src/**"`, want: true},
		{name: "edit trigger", setting: "true", when: "  when: [{type: anti, match: literal, pattern: oldLoader}]\n"},
	} {
		t.Run(tc.name, func(t *testing.T) {
			claim, scope := tc.claim, tc.scope
			if claim == "" {
				claim = line
			}
			if scope == "" {
				scope = `"**"`
			}
			e := write(claim, scope, tc.practice, tc.when)
			sum := sha256.Sum256([]byte(claim + "\x00" + strings.Join(e.Scope, "\x00")))
			plan := fmt.Sprintf(`[{"ID":%q,"Level":"team","Claim":%q}]`, id, hex.EncodeToString(sum[:]))
			if _, err := db.Exec(`INSERT OR REPLACE INTO settings VALUES (?, 'native.learned-start.v1', ?)`, "checkout:"+root, plan); err != nil {
				t.Fatal(err)
			}
			if tc.setting != "" {
				if _, err := db.Exec(`INSERT OR REPLACE INTO settings VALUES ('project', 'learning.alwaysOn', ?)`, tc.setting); err != nil {
					t.Fatal(err)
				}
			}
			candidates := map[string][]candidate{id: {{entry: e, level: "team", hash: "h"}}}
			got := checkedStartRules(opts, home, reader, candidates, available, itemFor)
			if (len(got) == 1) != tc.want || len(got) > 0 && !strings.Contains(got[0].Line, claim) {
				t.Fatalf("unexpected opening brief: %+v", got)
			}
			if tc.name == "folder area" && !strings.Contains(got[0].Line, "src/**") {
				t.Fatalf("folder scope missing from opening brief: %+v", got)
			}
		})
	}
}
