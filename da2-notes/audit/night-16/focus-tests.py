from pathlib import Path as P
import json,hashlib
n=P.cwd()
d=n.parents[1]/'join/native/delivery'
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
assert digest(d/'task_read.go')==digest(n/'retention/rc4-task_read.go')
p=d/'review_subject_test.go'
q=n/'focus/review_subject_test.go'
add=(n/'focus/subject.txt').read_text(encoding='utf8')
t=p.read_text(encoding='utf8')
t=t.replace('mex/native/delivery/entries"','mex/native/delivery/entries"\n\t"github.com/mex-memory/mex/native/internal/contract"')
assert 'f[0] == laterRead' in t
t=t.replace('if got := len(f) > 0 && f[0] == laterRead; got != tc.later {','''v := toolView{name:contract.ToolRead,rel:"billing/reports/total.go",output:&contract.ToolOutput{OK:true,Text:"func process(){}"}}
			if got := !f.applies(0,&entries.Item{Entry:e,Level:"personal"},v,true,nil); got != tc.later {''')
with q.open('x',encoding='utf8',newline='\n')as f:f.write(t+add)
for tag in ['red','new']:
 ds={str(p):str(q)}
 if tag=='new':ds[str(d/'task_read.go')]=str(n/'focus/named.go')
 with (n/'focus'/(tag+'.json')).open('x',encoding='utf8')as f:json.dump({'Replace':ds},f)
