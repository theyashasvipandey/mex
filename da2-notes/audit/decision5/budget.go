package delivery
import("os";"testing";"encoding/json";"strings";"reflect";"fmt";"github.com/mex-memory/mex/native/delivery/entries")
func TestBudgetCensus(t *testing.T){
 var batches [][]struct{ID,Body,Source,Ref string;Trial bool}
 raw,err:=os.ReadFile(os.Getenv("CENSUS_DIR")+"/units.json")
 if err!=nil{t.Fatal(err)}
 if err=json.Unmarshal(raw,&batches);err!=nil{t.Fatal(err)}
 before,after,withRef,possible,prices,lost:=0,0,0,0,0,0
 for i,b:=range batches{
  var ids []string
  for pass:=0; pass<2;pass++{
   var items []shaped
   for _,r:=range b{
    it:=item(r.ID,strings.TrimPrefix(r.Body,"[learned, trial] "))
    it.Hash="hash-"+r.ID; it.Level="personal"
    body:=r.Body
    action:="given"
    if r.Trial {
      it.Entry.Source=entries.Source{Type:r.Source, Producer:"learn-deeper", Label:"Learned, trial. Learned"}
      if pass==1{
       it.Entry.Source.Ref=r.Ref
       body=entries.Label(it.Entry,it.Level)+" "+it.Entry.OneLine
       if strings.Contains(body,"advisory from PR #"){possible++}
      }
    } else if strings.HasPrefix(body,"MEX is re-checking"){action="replaced"}
    it.Full,it.OneLine=body,body;cost:=entries.EstimateTokens(body)
    items=append(items,shaped{candidate:candidate{item:it,moment:momentAnchor,tier:tierFolder,exempt:true},verdict:held,action:action,oneLine:body,full:body,fullTok:cost,lineTok:cost})
   }
   plan:=pack(items,nil)
   total:=0
   var got []string
   for _,p:=range plan{
    if p.heldBack||p.action=="withheld"{continue}
    total+=p.tokens
    if strings.Contains(p.text,"advisory from PR #"){withRef++}
    got=append(got,p.item.Entry.ID)
    if !matchesGiven(p.item,p.item.Full,contentHash(p.item.Hash+"\n"+p.text)){t.Fatalf("invalid hash %s",p.text)}
   }
   if pass==0{before+=len(got);ids=got;prices-=total
   }else{after+=len(got);prices+=total;if !reflect.DeepEqual(got,ids){lost++;t.Errorf("different selection in %d",i)}}
  }
 }
 fmt.Printf("blocks=%d admittedBefore=%d admittedAfter=%d changed=%d optionalCitations=%d displayed=%d costDelta=%d\n",len(batches),before,after,lost,possible,withRef,prices)
}
