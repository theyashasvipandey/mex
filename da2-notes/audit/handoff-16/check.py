"""Offline index for the 16 December handoff. Python 3.11+. No model calls."""
import json, hashlib, sys
from pathlib import Path
from collections import Counter
assert __debug__ and sys.argv[1:] in (['create'],['verify'])
here=Path(__file__).resolve().parent
root=here.parent
night=root/'night-16'
assert here==Path("C:/mex-test-tmp/da2/audit/handoff-16")
result={'source':{},'counts':{},'rows':[]}
def read(p):
 b=p.read_bytes()
 result['source'][p.relative_to(root).as_posix()]=hashlib.sha256(b).hexdigest()
 return json.loads(b)
tot=Counter()
flags=Counter()
for repo,expected in [('hono',(39,29,4,6)),('novu',(135,104,15,16))]:
 grade=night/f'grading40/v40-{repo}-reuse/{repo}-scores.json'
 job=night/f'full/v40-{repo}-claude-code/results.json'
 scores=read(grade)
 published=read(job)['entries']
 by_id={e['id']:(i,e) for i,e in enumerate(published)}
 assert len(by_id)==len(published)
 found=set()
 c=Counter()
 for i,q in enumerate(scores):
  if q['rev']!='v40' or q['status']!='active':continue
  assert q['complete'] and q['repo']==repo and q['id']not in found
  found.add(q['id'])
  k,entry=by_id[q['id']]
  assert entry['status']=='active' and q['card']['rule'].startswith(entry['one_line'])
  judges=[q[t] for t in ('codex','claude')]
  assert all(g['A'] is True for g in judges)
  a,b=[g['F'] for g in judges]
  assert q['both']==(a==b=='supported') and q['either']==('supported' in (a,b))
  state='both' if q['both'] else 'split' if q['either'] else 'neither'
  c['active']+=1
  c[state]+=1
  if state=='both':continue
  flags['eitherOverreach']+=int('overreach'in(a,b))
  flags['bothOverreach']+=int(a==b=='overreach')
  flags['eitherContradicted']+=int('contradicted'in(a,b))
  flags['longerCard']+=int(entry['one_line']!=q['card']['rule'])
  result['rows'].append(dict(repo=repo,key=q['key'],id=q['id'],agreement=state,codex=a,claude=b,
   source=q['source'],ref=q['ref'],cardExtendsOneLine=entry['one_line']!=q['card']['rule'],
   scores=grade.relative_to(root).as_posix(),scoreIndex=i,job=job.relative_to(root).as_posix(),entryIndex=k))
 assert found=={v['id']for v in published if v['status']=='active'}
 assert tuple(c[t]for t in ('active','both','split','neither'))==expected
 result['counts'][repo]=dict(c)
 tot.update(c)
assert len(result['rows'])==41 and (flags['eitherOverreach'],flags['bothOverreach'],flags['eitherContradicted'])==(39,20,3)
result['rows'].sort(key=lambda v:('contradicted'not in (v['codex'],v['claude']),v['agreement']!='neither',v['repo'],v['key']))
result['counts']['combined']=dict(tot)
result['flags']=dict(flags)
b=(json.dumps(result,indent=2,ensure_ascii=False)+'\n').encode()
out=here/'cases.json'
if sys.argv[1]=='create':
 with out.open('xb')as fh:fh.write(b)
assert out.read_bytes()==b
print(result['counts'],result['flags'],hashlib.sha256(b).hexdigest())
