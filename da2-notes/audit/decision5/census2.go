package delivery

import (
 "testing"
 "path"
 "github.com/mex-memory/mex/native/delivery/rank"
 "github.com/mex-memory/mex/native/index/shift"
 "path/filepath"
 "os"
 "strings"
 "regexp"
 "encoding/json"
 "fmt"
 "github.com/mex-memory/mex/native/delivery/entries"
)
func TestReadCensus(t *testing.T) {
 dir:=os.Getenv("CENSUS_DIR")
 if dir=="" {t.Fatal("census dir missing")}
 root:=filepath.Join(dir,"a3api-platform","repo")
 ref:=regexp.MustCompile("(?m)^use Prophecy[\\\\]")
 e:=&entries.Entry{OneLine:"Do not introduce Prophecy in new tests under "+string(rune(96))+"tests"+string(rune(96))+"."}
 n,imports,older,hit,extra,missing,more,less:=0,0,0,0,0,0,0,0
 list:=map[string][]string{}
 err:=filepath.WalkDir(filepath.Join(root,"tests"),func(path string, f os.DirEntry, err error)error{
 if err!=nil{return err}; if f.IsDir()||!strings.HasSuffix(path,".php")||!f.Type().IsRegular(){return nil}
 rel,_:=filepath.Rel(root,path);rel=filepath.ToSlash(rel)
 d,err:=os.ReadFile(path);if err!=nil{return err}
 n++
 // Exact bytes through the first 72 source lines as in the task.
 win:=strings.Join(strings.SplitN(string(d),"\n",73)[:min(72,strings.Count(string(d),"\n")+1)],"\n")
 imported:=ref.MatchString(win)
 v:=toolView{rel:rel}
 var pairs map[[2]string]bool; old:=previousApplies(e,v,win,&pairs)
 now:=trialApplies(e,v,win,&trialContext{})
 key:=fmt.Sprintf("use=%t prev=%t now=%t",imported,old,now)
 list[key]=append(list[key],rel)
 if old{older++};if now{hit++};if imported{imports++}
 if imported&&!now{missing++};if !imported&&now{extra++};if now&&!old{more++};if old&&!now{less++}
 return nil
 })
 if err!=nil{t.Fatal(err)}
 b,_:=json.MarshalIndent(list,"","  ")
 if err:=os.WriteFile(filepath.Join(dir,"php-final.json"),b,0600);err!=nil{t.Fatal(err)}
 t.Logf("files=%d exact_import=%d previous=%d updated=%d no_import_but_hit=%d import_but_miss=%d added=%d lost=%d",n,imports,older,hit,extra,missing,more,less)
}

func previousApplies(e *entries.Entry, v toolView, readText string, phrases *map[[2]string]bool) bool {
	// A manual or changelog describes code, including old examples. Its
	// path can itself be a target, but a mention is not a use of the API.
	if shift.DocumentationPath(v.rel) {
		readText, v.added, v.removed = "", "", ""
	}
	named := false
	fileTarget := strings.Contains(e.OneLine, "`.")
	for _, span := range backticked(e.OneLine) {
		// Build and release are common words in source files. For a
		// command with options, look for the actual invocation prefix.
		if prefix, _, ok := strings.Cut(span, " -"); ok && prefix != "" {
			named, fileTarget = true, false
			for _, text := range []string{readText, v.added, v.removed} {
				if containsSymbol(text, prefix) {
					return true
				}
			}
			continue
		}
		name, _, call := strings.Cut(span, "(")
		if len(name) < 3 || !trialSymbol().MatchString(name) || !call && !strings.ContainsAny(name, "_.ABCDEFGHIJKLMNOPQRSTUVWXYZ") {
			continue
		}
		named = true
		fileTarget = fileTarget && !call && pathInText().FindString(name) == name
		for _, text := range []string{v.rel, readText, v.added, v.removed} {
			if containsSymbol(text, name) {
				return true
			}
		}
	}
	// A second filename (e.g. README.md) does not have to occur in a
	// matching file. A named API or command still needs its own evidence.
	if fileTarget {
		for _, target := range trialFileTarget().FindAllStringSubmatch(e.OneLine, 4) {
			named = true
			if strings.HasPrefix(v.rel, target[2]) && path.Ext(v.rel) == target[1] && path.Base(v.rel) != target[1] {
				return true
			}
		}
	}
	if named {
		return false
	}
	// Require neighboring terms in order. Never combine a path with
	// contents, or removed text with added text, to manufacture a match.
	if *phrases == nil {
		*phrases = map[[2]string]bool{}
		// A package name in a manifest is weak topical evidence. Explicit
		// names and commands have already been checked above.
		if isManifest(v.rel) {
			readText, v.added, v.removed = "", "", ""
		}
		for _, text := range []string{v.rel, readText, v.added, v.removed} {
			for phrase := range rank.ConnectedPairs(boundedText(text, 16384)) {
				(*phrases)[phrase] = true
			}
		}
	}
	for phrase := range rank.ConnectedPairs(e.OneLine) {
		if (*phrases)[phrase] {
			return true
		}
	}
	return false
}
