package delivery

import (
	"crypto/sha256"
	"database/sql"
	"encoding/json"
	"fmt"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"github.com/mex-memory/mex/native/brief"
	"github.com/mex-memory/mex/native/delivery/entries"
	"github.com/mex-memory/mex/native/internal/contract"
	"github.com/mex-memory/mex/native/record/place"
)

func TestRecentDecisionsUseTheBriefBudgetAndFallBackAtTheFirstMatchingRead(t *testing.T) {
	for _, agent := range []string{"claude-code", "codex"} {
		t.Run(agent, func(t *testing.T) {
			f := newFixture(t)
			f.agent, f.project = agent, "g-0123456789abcdef01234567"
			root, err := place.RealPath(f.root)
			if err != nil {
				t.Fatal(err)
			}
			f.root = root
			db, err := sql.Open("sqlite", filepath.Join(f.dir, "record.db"))
			if err != nil {
				t.Fatal(err)
			}
			defer db.Close()
			if _, err = db.Exec("CREATE TABLE settings(scope TEXT,key TEXT,value TEXT,PRIMARY KEY(scope,key))"); err != nil {
				t.Fatal(err)
			}
			set := func(scope, key, value string) {
				t.Helper()
				if _, err := db.Exec("INSERT OR REPLACE INTO settings VALUES(?,?,?)", scope, key, value); err != nil {
					t.Fatal(err)
				}
			}
			f.file("policy.json", "{\"lane\":\"stable\"}")
			checks := []string{"    - kind: key\n      role: complete\n      target: {file: policy.json, pointer: /lane}\n      saw: {value: stable}\n      files: {}\n"}
			const older, olderLine = "mx_deep0123456789abcdef0123456789abcdef", "Use the stable lane."
			f.entry(spec{id: older, kind: "rule", source: "docs", ref: "policy.json", evidence: "docs", oneLine: olderLine, checks: checks})
			set("checkout:"+f.root, "native.learned-start.v1", fmt.Sprintf("[{\"id\":%q,\"level\":\"team\",\"claim\":\"%x\"}]", older, sha256.Sum256([]byte(olderLine+"\x00**"))))
			set(f.project, "learning.alwaysOn", "true")

			var targets []entries.RecentTarget
			paths := map[string]string{}
			for i := 0; i < 8; i++ {
				id := fmt.Sprintf("mx_deep%032x", i+1)
				file := fmt.Sprintf("src/filter%d.ts", i+1)
				paths[id] = f.file(file, "export const filter = true")
				line := fmt.Sprintf("Keep policy %d in the display adapter because the renderer uses separate configuration for preview, reporting, and versioned output.", i+1)
				scope := "**"
				if i == 7 {
					scope = file
				}
				f.entry(spec{id: id, kind: "decision", source: "review", ref: "https://github.com/example/renderer/pull/47", evidence: "review",
					label: "Learned, trial. Recent decision. Display adapter policy", producer: "learn-deeper", level: "personal", scope: scope, oneLine: line, checks: checks})
				raw, err := os.ReadFile(filepath.Join(f.home, "projects", f.project, "notes", id+".md"))
				if err != nil {
					t.Fatal(err)
				}
				targets = append(targets, entries.RecentTarget{ID: id, Hash: fmt.Sprintf("sha256:%x", sha256.Sum256(raw))})
			}
			plan := func(targets []entries.RecentTarget, expires time.Time) {
				payload, err := json.Marshal(map[string]any{"targets": targets, "expires": expires})
				if err != nil {
					t.Fatal(err)
				}
				set(f.project, "learning.deep.recent.v1", string(payload))
			}
			future := time.Now().Add(time.Hour)
			plan(targets[:1], future)
			first := f.start("startup")
			mustHave(t, first, "Display adapter policy", "https://github.com/example/renderer/pull/47", olderLine)
			if strings.Index(first, "Display adapter policy") > strings.Index(first, olderLine) {
				t.Fatalf("older rule preceded the recent decision: %s", first)
			}

			f.session = "budget"
			plan(targets, future)
			prepared := prepareStart(f.event(contract.SessionStart), f.env())
			used := 0
			for _, item := range prepared.Items {
				if item.AlwaysOn {
					used += brief.TokenBound("\n" + item.Line + " (" + item.ID + ")")
				}
			}
			if used < 350 || used > 450 {
				t.Fatalf("learned start budget used %d", used)
			}
			start := f.start("startup")
			mustHave(t, start, "Keep policy 1")
			last := targets[7].ID
			if strings.Contains(start, last) {
				t.Fatalf("a decision over budget was sent at start: %s", start)
			}
			action := func(tool contract.Tool) string {
				if agent == "codex" {
					return f.send(f.event(contract.PostTool, tool))
				}
				return f.send(f.event(contract.PostToolBatch, tool))
			}
			other := action(read(f.file("src/unrelated.ts", "export {}"), "export {}"))
			if strings.Contains(other, "Display adapter policy") {
				t.Fatalf("unrelated read got the decision: %s", other)
			}
			if repeated := action(read(paths[targets[0].ID], "export const filter = true")); strings.Contains(repeated, "Keep policy 1") {
				t.Fatalf("start decision repeated on read: %s", repeated)
			}
			lastRead := read(paths[last], "export const filter = true")
			if agent == "codex" {
				lastRead = shell(fmt.Sprintf("Get-Content -LiteralPath '%s'", paths[last]), "export const filter = true", true)
			}
			mustHave(t, action(lastRead), "Keep policy 8", "https://github.com/example/renderer/pull/47")
			if repeated := action(edit(paths[last], "export const filter = false")); strings.Contains(repeated, "Keep policy 8") {
				t.Fatalf("read decision repeated on edit: %s", repeated)
			}

			f.session = "scoped-with-room"
			plan(targets[7:], future)
			if scopedStart := f.start("startup"); strings.Contains(scopedStart, "Keep policy 8") {
				t.Fatalf("file advice was sent at start with room in the brief: %s", scopedStart)
			}
			mustHave(t, action(lastRead), "Keep policy 8")

			f.session = "superseded"
			plan(targets[7:], time.Now().Add(-time.Hour))
			if expired := f.start("startup") + action(lastRead); strings.Contains(expired, "Display adapter policy") {
				t.Fatalf("expired decision was delivered: %s", expired)
			}
			f.session = "unproven"
			plan(targets[7:], future)
			f.file("policy.json", "{\"lane\":\"other\"}")
			if stale := f.start("startup") + action(lastRead); strings.Contains(stale, "Display adapter policy") {
				t.Fatalf("unproven decision was delivered: %s", stale)
			}
		})
	}
}
