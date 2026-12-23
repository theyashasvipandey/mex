package delivery
import("fmt"; "os"; "testing"; "encoding/json";"strings";"sort";"github.com/mex-memory/mex/native/delivery/entries";"github.com/mex-memory/mex/native/delivery/rank")
func TestInspectRead(t *testing.T){
b,err:=os.ReadFile("C:/mex-test-tmp/da2/audit/night-16/probe2rows.json");if err!=nil{t.Fatal(err)}
var rows [][]string
if err=json.Unmarshal(b,&rows); err!=nil{t.Fatal(err)}
terms:=func(s string)string{a:=[]string{};for w:=range subjectTerms(s){a=append(a,w)};sort.Strings(a);return strings.Join(a," ")}
for _,r:=range rows{
b,err:=os.ReadFile(r[0]);if err!=nil{t.Fatal(err)}
it,err:=entries.ItemFromFile(b,"personal");if err!=nil{t.Fatal(err)}
c,_,_:=strings.Cut(it.Entry.OneLine,", ")
fmt.Println(it.Entry.ID[7:13],"cond",terms(c),"advice",terms(it.Entry.OneLine))
for _,s:=range r[1:]{
 f:=focusNotes(s,[]entries.Item{*it});q,d:=reviewQuestion(s)
 _,_,_=q,d,rank.Tokens
 w,ex:=requestedWork(s,len(subjectTerms(s)));fmt.Println(f,"practice",it.Entry.Practice!=nil,"elig",deferUnrelatedReview(it.Entry,w,subjectTerms(s),ex),"sym",namesSymbol(w,it.Entry.OneLine),"work",terms(s),"tail",d,terms(s[strings.LastIndex(s,". ")+2:]))
}
}
}