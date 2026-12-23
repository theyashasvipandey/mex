package delivery

import (
	"bytes"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"github.com/mex-memory/mex/native/capture"
	"github.com/mex-memory/mex/native/delivery/entries"
	"github.com/mex-memory/mex/native/delivery/rank"
	"github.com/mex-memory/mex/native/index"
	"github.com/mex-memory/mex/native/internal/adapter/claude"
	"github.com/mex-memory/mex/native/internal/adapter/codex"
	"github.com/mex-memory/mex/native/internal/contract"
	"os"
	"path/filepath"
	"sort"
	"testing"
)

type editsEvent struct {
	Ev      string
	Payload json.RawMessage
}
type editsRow struct{ Calls []editsEvent }
type editsInput struct {
	Key, Host, File, Target string
	N, Prompt, Read int
}
type editsResult struct {
	Key                               string
	Focus, LightFocus []byte
    LightIDs []string
	Active, Verified, Matched, Prefix bool
	IDs, Ordinary, Shared, Excluded []string
    TargetIndex, TargetAction int
    Broad, Scoped, Prose, Process, Trial, ScopedRead, InScope, HasPractice, Named bool
    Triggers int
    Work string
}

func TestProductionEdits(t *testing.T) {
	base := os.Getenv("RETENTION_ROOT")
	if base == "" {
		t.Fatal("missing private folder")
	}
	errcheck := func(err error) {
		t.Helper()
		if err != nil {
			t.Fatal(err)
		}
	}
	read := func(file string) []byte { t.Helper(); b, err := os.ReadFile(file); errcheck(err); return b }
	data := func(file string, v any) { t.Helper(); errcheck(json.Unmarshal(read(file), v)) }
	var paths []string
	var stored struct{Sources map[string][]editsInput; Events map[string][]editsRow}
    data(filepath.Join(base, "ext-inputs.json"), &stored)
    for trace := range stored.Sources { paths = append(paths,trace) };sort.Strings(paths)
	results := []editsResult{}
	itemCache := map[string]entries.Item{}
	for _, trace := range paths {
		folder := filepath.Dir(trace)
		home := filepath.Join(folder, "home", ".mex")
		rows := stored.Events[trace]
        meta := stored.Sources
        anyFile := func(s string) string {
			t.Helper()
			files, err := filepath.Glob(filepath.Join(home, s, "*.json"))
			errcheck(err)
			if len(files) != 1 {
				t.Fatal(files)
			}
			return files[0]
		}
		var reg struct {
			Project string `json:"project_id"`
			Root    string
		}
		data(anyFile("index-checkouts"), &reg)
		var cache struct {
			Files map[string]struct {
				Hash  string
				Entry *entries.Entry
			}
		}
		data(anyFile("delivery-entries"), &cache)
		names := []string{}
		for key, entry := range cache.Files {
			if entry.Entry != nil && entry.Entry.Status == "active" {
				names = append(names, key)
			}
		}
		sort.Strings(names)
		items := make([]entries.Item, 0, len(names))
		for _, key := range names {
			saved := cache.Files[key]
			file := filepath.Join(home, "projects", reg.Project, "notes", saved.Entry.ID+".md")
			b := read(file)
			s := sha256.Sum256(b)
			if "sha256:"+hex.EncodeToString(s[:]) != saved.Hash {
				t.Fatal("note hash mismatch", file)
			}
			it, ok := itemCache[saved.Hash]
			if !ok {
				got, err := entries.ItemFromFile(b, "personal")
				errcheck(err)
				it = *got
				it.Hash = saved.Hash
				itemCache[saved.Hash] = it
			}
			if it.Entry.ID != saved.Entry.ID {
				t.Fatal("ID mismatch", file)
			}
			items = append(items, it)
		}
		snap := &entries.Snapshot{Items: items}
        lightItems,err:=entries.OfflineLightCopy(items)
        errcheck(err)
        lightSnap:=&entries.Snapshot{Light:true,Items:lightItems}
		env := Environment{RecordDirectory: home, Home: home}
		indexes := fileIndexCache{}
		env.fileIndexes = &indexes
		ix, err := index.Open(home, reg.Project, reg.Root)
		errcheck(err)
		indexed, err := ix.IndexedPaths()
		errcheck(err)
		ix.Close()
		if len(indexed) == 0 {
			t.Fatal("absent paths")
		}
		broad := entries.BroadLearned(func() []string { return indexed })
		for _, q := range meta[trace] {
			calls := rows[q.N].Calls
			parse := func(n int) contract.Event {
				t.Helper()
				parser := claude.Profile{}.Parse
				if q.Host == "codex" {
					parser = codex.Profile{}.Parse
				}
				event, err := parser(calls[n].Ev, calls[n].Payload)
				errcheck(err)
				event.ProjectID = reg.Project
				event.Checkout = reg.Root
				return event
			}
			prompt, post := parse(q.Prompt), parse(q.Read)
			if prompt.Prompt == nil || prompt.SessionID != post.SessionID {
				t.Fatal("different session", q.Key)
			}
			text := rank.PromptText(prompt.Prompt.Text)
			prompt.Prompt.Text = text
			result := editsResult{Key: q.Key}
			var f readFocus
			if prompt.Prompt.Typed && !capture.Pasted(text) && !rank.Machine(text) {
				anchors:=VerifyAnchors(prompt,env)
        f=focusNotes(text,items,anchors...)
        result.LightFocus=focusNotes(text,lightItems,anchors...)
			}
			original, err := os.ReadFile(focusFile(prompt, env))
			if err == nil {
				pos := len(items) + 8
				if len(original) != pos+32 || !bytes.Equal(focusDigest(items, original[:pos]), original[pos:]) {
					t.Fatal("archived focus integrity", q.Key, len(original), len(items))
				}
				result.Verified = true
				result.Matched = bytes.Equal(f, original[8:pos])
			} else if os.IsNotExist(err) {
				result.Matched = len(f) == 0
			} else {
				errcheck(err)
			}
			result.Focus = f
			for _, v := range views(post, nil) {
				if v.name != contract.ToolRead {
					continue
				}
				if result.Active || v.rel != q.File || v.failed || v.unconfirmedShell || v.output == nil || !v.output.OK || v.output.Interrupted || v.output.Text == "" {
					t.Fatal("invalid window", q.Key, v.rel, q.File)
				}
				result.Active = true
				result.Prefix = v.readFromStart
				for _, c := range moments(v, snap, nil, func(string, string) bool { return false }, broad) {
                    result.Ordinary = append(result.Ordinary, c.item.Entry.ID)
                }
                found := false
                for i := range items {
                    it := &items[i]
                    e := it.Entry
                    if e.ID != q.Target { continue }
                    found = true
                    result.TargetIndex = i
                    if len(f)>0 { result.TargetAction = int(f[i]) }
                    result.Broad = broad(e)
                    result.InScope = inScope(it, v.rel)
                    result.Scoped = scopeTier(it, v.rel) == tierFile
                    result.Prose = learnedProse(e)
                    result.Process = processRule(e)
                    result.Triggers = len(e.When)
                    result.HasPractice = it.HasPractice || e.Practice != nil
                    result.Trial = trialApplies(e,v,v.output.Text,&trialContext{})
                    result.ScopedRead = scopedReadApplies(it,v,v.output.Text,&trialContext{})
                    words:=subjectTerms(text)
                    work,excluded:=requestedWork(text,len(words))
                    result.Work=work
                    result.Named=namesSymbol(work,e.OneLine)
                    for term:=range subjectTerms(e.OneLine) {
                       if words[term] { result.Shared=append(result.Shared,term) }
                       if excluded[term] {result.Excluded=append(result.Excluded,term)}
                    }
                    sort.Strings(result.Shared); sort.Strings(result.Excluded)
                }
                if !found { t.Fatal("missing target",q.Key) }
                v.focus=result.LightFocus
        for _,c:=range moments(v,lightSnap,nil,func(string,string)bool{return false},broad){
            result.LightIDs=append(result.LightIDs,c.item.Entry.ID)
        }
        v.focus=f
				for _, c := range moments(v, snap, nil, func(string, string) bool { return false }, broad) {
					result.IDs = append(result.IDs, c.item.Entry.ID)
				}
			}
			if !result.Active {
				t.Fatal("no read", q.Key)
			}
			results = append(results, result)
		}
		indexes.close()
	}
	blob, err := json.Marshal(results)
	errcheck(err)
	file, err := os.OpenFile(filepath.Join(os.Getenv("OUTPUT_ROOT"),"production-edits.json"), os.O_CREATE|os.O_WRONLY|os.O_EXCL, 0600)
	errcheck(err)
	_, err = file.Write(blob)
	errcheck(err)
	errcheck(file.Close())
}
