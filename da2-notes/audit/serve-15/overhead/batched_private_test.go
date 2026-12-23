package delivery

import (
	"bytes"
	"crypto/sha256"
	"encoding/json"
	"fmt"
	"github.com/mex-memory/mex/native/delivery/entries"
	"github.com/mex-memory/mex/native/internal/contract"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"
)

type ovTask struct{ Prompt, Text, Rel string }
type ovSet struct {
	Name  string
	Tasks []ovTask
	Files []struct{ Src, Hash string }
}

func TestBatchedPrivate(t *testing.T) {
	ok := func(e error) {
		t.Helper()
		if e != nil {
			t.Fatal(e)
		}
	}
	read := func(p string) []byte { t.Helper(); b, e := os.ReadFile(p); ok(e); return b }
	var sets []ovSet
	ok(json.Unmarshal(read("C:/mex-test-tmp/da2/audit/serve-15/overhead/inputs.json"), &sets))
	var mixed entries.Snapshot
	var combined []ovTask
	count := 0
	for _, s := range sets {
		record, home, root := t.TempDir(), t.TempDir(), t.TempDir()
		dest := filepath.Join(home, "projects", "project", "notes")
		ok(os.MkdirAll(dest, 0700))
		for _, f := range s.Files {
			data := read(f.Src)
			if fmt.Sprintf("%x", sha256.Sum256(data)) != f.Hash {
				t.Fatal("hash mismatch")
			}
			target := filepath.Join(dest, filepath.Base(f.Src))
			ok(os.WriteFile(target, data, 0600))
			old := time.Now().Add(-10 * time.Second)
			ok(os.Chtimes(target, old, old))
		}
		full, err := entries.LoadLight(record, home, "project", root)
		ok(err)
		light, err := entries.LoadLight(record, home, "project", root)
		ok(err)
		if !light.Light || len(light.Items) == 0 || !bytes.Equal(focusDigest(light.Items, nil), focusDigest(full.Items, nil)) {
			t.Fatal("light, full mismatch")
		}
		timeOverhead(t, s.Name, len(s.Files), light, s.Tasks, 2)
		count += len(s.Files)
		combined = append(combined, s.Tasks...)
		for i := 0; i < 4; i++ {
			for _, item := range light.Items {
				e := *item.Entry
				e.ID = fmt.Sprintf("mx_deep%x", sha256.Sum256([]byte(fmt.Sprintf("%d/%s/%s", i, s.Name, e.ID))))[:39]
				item.Entry = &e
				item.Hash = fmt.Sprintf("sha256:%x", sha256.Sum256([]byte(item.Hash+e.ID)))
				mixed.Items = append(mixed.Items, item)
			}
		}
	}
	mixed.Light = true
	timeOverhead(t, "mixed4x", count*4, mixed, combined, 1)
}
func timeOverhead(t *testing.T, name string, count int, snap entries.Snapshot, tasks []ovTask, reps int) {
	t.Helper()
	env := Environment{RecordDirectory: t.TempDir(), Now: time.Now()}
	root := t.TempDir()
	ev := contract.Event{Agent: "claude-code", SessionID: "synthetic", ProjectID: "project", Checkout: root, Kind: contract.Prompt}
	readEv := ev
	readEv.Kind = contract.PostToolBatch
	broad := entries.BroadLearned(nil)
	trials, learned, sum, cacheBytes := 0, 0, 0, 0
	for _, it := range snap.Items {
		if it.Entry.LearnedTrial() {
			trials++
		}
		if it.Entry.Learned() {
			learned++
		}
		broad(it.Entry)
	}
	var samples []map[string]any
	actions := map[byte]int{}
	checked := false
	for run := -1; run < reps; run++ {
		for _, q := range tasks {
			ev.Prompt = &contract.PromptIn{Typed: true, Text: q.Prompt}
			var anchors []Anchor
			if strings.Contains(q.Prompt, q.Rel) {
				anchors = []Anchor{{Kind: "path", Path: q.Rel}}
			}
			v := toolView{name: contract.ToolRead, rel: q.Rel, checkout: root, project: "project", output: &contract.ToolOutput{OK: true, Text: q.Text}}
			a := time.Now()
			predicted := focusNotes(q.Prompt, snap.Items, anchors...)
			pure := time.Since(a)
			rememberFocus(ev, env, &snap, anchors...)
			const loads = 20
			const passes = 100
			var focus readFocus
			b := time.Now()
			for j := 0; j < loads; j++ {
				focus = loadFocus(readEv, env, &snap)
				if len(focus) != len(snap.Items) {
					t.Fatal("load failure")
				}
			}
			perLoad := time.Since(b) / loads
			if !bytes.Equal(predicted, focus) {
				t.Fatal("decision mismatch")
			}
			c := time.Now()
			for j := 0; j < passes; j++ {
				for i := range snap.Items {
					it := &snap.Items[i]
					if it.Entry.Learned() && focus.applies(i, it, v, false, broad) {
						sum++
					}
				}
			}
			perApply := time.Since(c) / passes
			if !checked && len(focus) > 0 {
				if len(focus) != len(snap.Items) {
					t.Fatal("shape")
				}
				info, err := os.Stat(focusFile(ev, env))
				if err != nil {
					t.Fatal(err)
				}
				cacheBytes = int(info.Size())
				if cacheBytes != len(focus)+40 {
					t.Fatal("size")
				}
				bad := snap
				bad.Items = append([]entries.Item(nil), snap.Items...)
				bad.Items[0].Hash += "!"
				if len(loadFocus(readEv, env, &bad)) != 0 {
					t.Fatal("stale")
				}
				later := env
				later.Now = env.Now.Add(focusAge + time.Second)
				if len(loadFocus(readEv, later, &snap)) != 0 {
					t.Fatal("expired")
				}
				changed := readEv
				changed.SessionID += "other"
				if len(loadFocus(changed, env, &snap)) != 0 {
					t.Fatal("session")
				}
				checked = true
			}
			if run < 0 {
				continue
			}
			for _, f := range focus {
				actions[f]++
			}
			samples = append(samples, map[string]any{"decision": pure, "batchedLoad": perLoad, "batchedApply": perApply, "estimate": perLoad + perApply, "bound": len(focus) > 0})
		}
	}
	if !checked {
		t.Fatal("no cache observed")
	}
	data, err := json.Marshal(map[string]any{"name": name, "count": count, "usable": len(snap.Items), "learned": learned, "trial": trials, "bytes": cacheBytes, "actions": actions, "samples": samples, "matched": sum, "validated": checked})
	if err != nil {
		t.Fatal(err)
	}
	t.Logf("TIMING %s", data)
}
