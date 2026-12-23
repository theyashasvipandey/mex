from pathlib import Path
import json,difflib
root=Path(__file__).resolve().parent
read=lambda f:json.loads((root/f).read_bytes())
pairs=[]
for s in read('scores.json'):
    case=s['id']
    before=read(case+'.json')['files']
    after=read('answers/'+s['tag']+'.json')['files']
    files=[p for p in before if before[p]!=after[p]]
    diff=''
    for f in files:
        diff+='diff --git a/'+f+' b/'+f+'\n'+''.join(difflib.unified_diff(before[f].splitlines(True),after[f].splitlines(True),'a/'+f,'b/'+f))
    pairs.append(dict(id=case,tag=s['tag'],diff=diff,files=files))
out=root/'diffs.json'
if out.exists(): assert read(out.name)==pairs
else:out.write_text(json.dumps(pairs),encoding='utf-8')
