package delivery

import (
 "testing"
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
 old:=trialApplies(e,v,win,&trialContext{imports:map[string]bool{}})
 now:=trialApplies(e,v,win,&trialContext{})
 key:=fmt.Sprintf("use=%t prev=%t now=%t",imported,old,now)
 list[key]=append(list[key],rel)
 if old{older++};if now{hit++};if imported{imports++}
 if imported&&!now{missing++};if !imported&&now{extra++};if now&&!old{more++};if old&&!now{less++}
 return nil
 })
 if err!=nil{t.Fatal(err)}
 b,_:=json.MarshalIndent(list,"","  ")
 if err:=os.WriteFile(filepath.Join(dir,"php.json"),b,0600);err!=nil{t.Fatal(err)}
 t.Logf("files=%d exact_import=%d previous=%d updated=%d no_import_but_hit=%d import_but_miss=%d added=%d lost=%d",n,imports,older,hit,extra,missing,more,less)
}
