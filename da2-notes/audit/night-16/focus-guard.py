from pathlib import Path as P
import json,hashlib
n=P.cwd()
d=n.parents[1]/'join/native/delivery'
def put(path,v):
 with path.open('x',encoding='utf8',newline='\n') as f:f.write(v)
test=d/'review_subject_test.go'
impl=d/'task_read.go'
assert hashlib.sha256(impl.read_bytes()).hexdigest()=='e975185f86d92a7d6b75c3f7bd93953b3cbaf8d2bd5edca7e32c56ab59f9e8ba'
t=test.read_text().replace('import (','import (\n "strings"',1)
u=impl.read_text()
u=u.replace('if scope == "**" || strings.HasSuffix(scope, "/**") {\n\t\t\tfolder = true','''if dir,ok:=strings.CutSuffix(scope, "/**"); scope == "**" || ok && !strings.ContainsAny(dir,"*?[]{}") {
            folder = true''')
assert 'dir,ok:=' in u
u=u.replace('return normal && scopeTier(it, v.rel) == tierFile','''if !normal || scopeTier(it, v.rel) == tierFile {
            return normal
        }
        // A literal file may be written with a leading ./ or with
        // different case on Windows. Use the existing scope matcher.
        for _, scope := range it.Scopes {
            if !strings.ContainsAny(scope.Glob,"*?[]{}") && scope.MatchString(v.rel) {
                return true
            }
        }
        return false''')
assert 'scope.Glob,' in u
q=n/'focus/guard_test.go'
p=n/'focus/guard.go'
put(q,t+(n/'focus/cases6.txt').read_text())
put(p,u)
for tag in ['before6','after6']:
 files={str(test):str(q)}
 if tag=='after6':files[str(impl)]=str(p)
 put(n/'focus'/(tag+'.json'),json.dumps({'Replace':files}))