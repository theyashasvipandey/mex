"""Verify the local source state, frozen evidence and scores offline."""
import hashlib,json,subprocess
from pathlib import Path
root=Path(__file__).resolve().parent
j=root.parents[1]/'join'
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def get(p):return json.loads(p.read_bytes())
def git(*args):return subprocess.check_output(['git',*args],cwd=j).decode().strip()
def state():
    v=get(root.parent/'preserve-15/verified-sources.json')
    files=sorted(set(git('ls-files','-m','-o','--exclude-standard').splitlines())|set(git('diff','--name-only','HEAD').splitlines()))
    live={k:sha(j/k) for k in files}
    assert git('rev-parse','HEAD')==v['head']
    assert all(live[k]==h for k,h in v['files'].items() if k.startswith('src/'))
    assert live['native/delivery/task_read.go']==sha(root/'overhead/deferred_task_read.go')
    for f in (root/'graded-src').glob('*.go'):
        if not f.name.startswith('task_read'):assert live['native/delivery/'+f.name]==sha(f)
    artifacts=['final.exe','optimized.exe','reads/locked.json','reads/final/blind/report.json','reads/optimized/equivalence.json','proof/final-evidence.json','transfer/result.json','transfer/optimized.result.json','overhead/deferred.measure.evidence.json','outcome/plan.json','outcome/answers.json','outcome/score.py','learning/frozen.json','learning/comparison.json']
    return dict(head=v['head'],branch=git('branch','--show-current'),files=live,evidence={k:sha(root/k) for k in artifacts})
if __name__=='__main__':
    manifest=get(root/'sources.json')
    assert state()==manifest
    report=get(root/'reads/final/blind/report.json')
    assert manifest['evidence']['final.exe']==report['variants']['final']['binary']
    assert manifest['evidence']['optimized.exe']=='d50ded7e005474c67bb58e9960e7bb3f9536779138f5b7fd722517d70e2a69fc'
    for b,expected in [('baseline',(12,46,32,9,9,0)),('candidate',(15,35,17,10,8,2)),('final',(19,40,18,14,9,5))]:
        for host in ['claude-code','codex']:
            v=report['variants'][b]['hosts'][host]['total']
            w,p=v['all'],v['pairs']['all']
            result=(w['both']['strictTasks'],w['lines'],w['unhelpfulBoth'],p['hit'],p['falseAlarm'],p['cleanPair'])
            assert result==expected
            print(b,host,result)
    print(len(manifest['files']),'local source files, verified TypeScript and evidence hashes')
