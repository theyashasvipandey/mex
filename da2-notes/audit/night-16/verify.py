"""Private read-only verifier. From this folder, python -B verify.py verify."""
from pathlib import Path as P
import subprocess,sys,json,hashlib,statistics,itertools,collections,re
assert __debug__ and sys.argv[1]in ['seal','verify']
n=P(__file__).resolve().parent
assert n==P('C:/mex-test-tmp/da2/audit/night-16')
def sha(p):
 d=hashlib.sha256()
 with p.open('rb')as obj:
  for block in iter(lambda:obj.read(2**20),b''):d.update(block)
 return d.hexdigest()
def read(f):return json.loads((n/f).read_bytes())
def out(f,item):
 b=(json.dumps(item,ensure_ascii=False,indent=2)+'\n').encode()
 if (n/f).exists():assert b==(n/f).read_bytes(),f
 else:
  assert sys.argv[1]=='seal'
  with (n/f).open('xb')as target:target.write(b)
if sys.argv[1]=='verify':
 for f,h in read('evidence.json')['files'].items():assert sha(n/f)==h,f
subprocess.run([sys.executable,'-B',str(n/'reviewed-source.py'),'verify'],check=True,cwd=n)
assert sha(n/'reviewed-source.json')=='93dc83ff0026306382cc59119ca5449c9217610d3ec684d55729bdf401556dfb'
assert sha(n/'reviewed-source.zip')=='e030ca65148075568be1ea2303994ba072e7b10c0bcfd9e4082deb45ce3a56f7'
assert sha(n/'ci6.exe')=='51008ae14dfb9d478c63b691f7f3ae3b62354283390e793fed5d08ba1796ba7f'
assert sha(n/'scores-wide.json') and read('scores-wide.json')['script']==sha(n/'check-wide.py')
profile=read('outcomes.json')['profiles']
for k,expected in [('final',[18,20,23,19]),('development',[18,20,21,19]),('finalRepeat',[10,11,11,12])]:
 assert [profile[k][u]['last']['passes']for u in ('plain','beta2','mex','reference')]==expected
assert len(read('inputs6.json')['rows'])==38
assert [u['id']for u in read('gates6.json')['gates']if u['status']!='pass']==['hook-timing','overlay']
assert read('gates6.json')['dirty']
assert len([t for t in (n/'final6-go.log').read_text().splitlines()if t.startswith('ok')])==38
assert (n/'final6-vet.log').stat().st_size==0
checks={};pressure={}
for tag in ['quiet-old','quiet-final','quiet-rc5','quiet-rc6']:
 rows=read(tag+'/summary.json')['all'];assert len(rows)==198
 pairs=[(r,next(t for t in rows if t['role']=='repeat' and t['sid']==r['sid']))for r in rows if r['role']=='first']
 assert len(pairs)==len({v['sid']for v,w in pairs})==36
 assert all(v['receipts']==int(v['hit'])and w['receipts']==int(v['hit'])+int(w['hit'])<=1 for v,w in pairs)
 pressure[tag]=dict(first=sum(v['hit']for v,w in pairs),eventual=sum(v['hit']or w['hit']for v,w in pairs),errors=sum(bool(r['errors'])for r in rows),
  noWriterMedianMs={h:round(statistics.median(v['wall']for v,w in pairs if v['host']==h and not v['delay']))for h in ('claude-code','codex')})
for repo in ('hono','novu'):
 name='grading40/v40-'+repo+'-reuse/'
 data=read(name+repo+'-scores.json')
 run=read('full/v40-'+repo+'-claude-code/results.json')
 assert run['state']=='done with gaps'and run['jobTokens']<=run['limit']
 assert all(r['complete'] for r in data)
 measured=sum(sum(row[k]for k in ['input','cache_write','cache_read','output']) for row in run['calls']if not row['estimated'])
 row=checks[repo]=dict(sources=run['sources'],metered=measured,estimate=run['estimate'],ceiling=run['limit'],reservation=run['jobTokens']-measured,ledger=run['jobTokens'],calls=len(run['calls']))
 for arm in ('beta','v40'):
  a=[t for t in data if t['rev']==arm];active=[t for t in a if t['status']=='active']
  row[arm]=dict(saved=len(a),active=len(active),accepted=sum(t['both']for t in active),split=sum(not t['both']and t['either']for t in active),rejected=sum(not t['either']for t in active),
   multiSource=sum(len(t['card']['evidence'])>1 for t in active),singlePRBody=dict(total=0,passCount=0,neither=0))
  body=row[arm]['singlePRBody']
  for t in active:
   e=t['card']['evidence']
   if len(e)==1 and e[0]['kind']=='pr-text':
    body['total']+=1;body['passCount']+=int(t['both']);body['neither']+=int(not t['either'])
 assert row['v40']['accepted']==(29 if repo=='hono'else 104)
out('observed.json',dict(learning=checks,locks=pressure))
assert sha(n/'patch5.json')=='b404849a24a9c910815ff8e5c9c31add93716fb1587f9d6b382ec5d05f8dca40'
for idx in range(1,5):
 assert 'Test Files ' in (n/f'root6-{idx}.log').read_text(encoding='utf8')
assert '1131 passed (1131)' in (n/'integration6.log').read_text(encoding='utf8')
assert '85 passed (85)' in (n/'integration6.log').read_text(encoding='utf8')
for f,d in [('mex-hook.exe','fcc8d2c1a1ed7416b2a903d3237a21e1823acce6ab931ff78119baab09d0bc06'),('THIRD-PARTY-NOTICES.txt','0703d833367debccefc87782a85fefa5550ae9723305249ab8291f11a0ba073b')]:
 assert sha(n.parents[1]/'join/npm/hook-win32-x64/bin'/f)==d
assert (n/'overlay6.log').stat().st_size>0
patterns="""*.py *.mjs *.log *.json *.md *.exe reviewed-source.zip
holdout/grade.py holdout/cases.json holdout/controls.json holdout/locked.json extension/*.py extension/*.json extension/*.md wave2/pins.json wave2/correction.json
sessions/*.json sessions/*/receipt.json sessions/*/submission-*.json sessions/*/calls.jsonl sessions/*/rules.txt
grading/*.md grading/*.mjs grading/*.json grading40/*.mjs grading40/*.log grading40/v40-*/*.json grading40/v40-*/runs/*/receipt.json
full/*.log full/*.mjs full/*.py full/v40-*/*.json full/v39-*/results.json full/inputs-*/prepared.json full/inputs-*/source.json
independent-audit/*.md independent-audit/*.py independent-audit/*.json
reference/*.md reference/*.json reference/*.mjs expansion-reference/*.md expansion-reference/*.json expansion-reference/*.mjs
beta-compare/*.json beta-compare/*.md beta-compare/*.mjs expansion-beta/*.json expansion-beta/*.md expansion-masked/results.json
retention/*.md retention/*.py retention/*.go retention/*.json retention/*.log
legacy-check/rc5/*.md legacy-check/rc5/*.json legacy-check/rc5/*.py legacy-check/rc5/*.mjs legacy-check/rc5/repairs/*.json legacy-check/rc5/repairs/*/*.json legacy-check/rc5/*/*/*/mechanics.json legacy-check/rc5/*/*/*/traces.json
focus/*.go focus/*.log ledger/*.md ledger/*.json ledger/*.log noop/*.log noop/*.json noop/*.md
linux6/*.log linux6/linux.py linux6/mex-hook rust-target/release/mex-graph.exe
learning/*.md learning/*.log learning/*.json counter-diag/results.json consistency/final/*.json consistency/final/*.mjs consistency/*.log consistency/*.json context/*.json
upgrade-review/*.md upgrade-review/*.mjs upgrade-review/*.json client-tests/*.json client-tests/*.log
quiet-*/summary.json quiet-*/trace.jsonl rc2-locked/summary.json overlay6-summary.jsonl""".split()
for tag in ('lapsed','fixed','delivery','rc4-live','expanded','rc5-live','rc5-wide','rc6-live','rc6-wide','beta2'):
 patterns.append(tag+'/results.json')
 if tag.startswith('rc6'):patterns.extend([tag+'/*/native.json',tag+'/*/stage.json',tag+'/*/errors.json'])
included={}
for pattern in patterns:
 for f in n.glob(pattern):
  if f.name=='evidence.json':continue
  assert f.is_file() and not f.is_symlink(),f
  included[f.relative_to(n).as_posix()]=sha(f)
assert len(included)>600
out('evidence.json',dict(files=dict(sorted(included.items()))))
print(len(included),'pinned evidence files',sha(n/'evidence.json'))
print('lock recovery',pressure['quiet-rc6'])
