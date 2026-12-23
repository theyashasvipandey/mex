"""Post-scoring sensitivity only. Run immutable and extended static interpreters over identical data.
Never run the submitted source or import application modules. Keep the acceptance predicates unchanged.
"""
from pathlib import Path as P
import hashlib,json,sys,subprocess
n=P(__file__).resolve().parent
assert __debug__ and n==P('C:/mex-test-tmp/da2/audit/night-16')
def load(f):return json.loads((n/f).read_bytes())
def sha(b):return hashlib.sha256(b).hexdigest()
def save(p,b):
 if not isinstance(b,bytes):b=(json.dumps(b,ensure_ascii=False,indent=2)+'\n').encode()
 if (n/p).exists():assert (n/p).read_bytes()==b
 else:
  with (n/p).open('xb')as f:f.write(b)
orig=n/'extension/grade.py'
assert sha(orig.read_bytes())==load('extension/locked.json')['sources']['grade.py']
src=orig.read_text(encoding='utf8')
def change(a,b):
 global src
 assert src.count(a)==1,a
 src=src.replace(a,b)
change('/night-16/extension','/night-16/independent-audit')
change("v,e,t=simulate(fn.body,{**imports", "v,e,t=simulate(fn.body,{**({} if names else {'__name__':'click.utils'}),**imports")
change("key,value=assignment(stmt);namespace[key]=ev(value)", """if isinstance(stmt,ast.AnnAssign) and stmt.value is None:
     needed(isinstance(stmt.target,ast.Name) and isinstance(stmt.annotation,ast.Name) and stmt.annotation.id=='object')
     continue
    key,value=assignment(stmt);namespace[key]=ev(value)""")
change("     needed(k in ('warnings','keyword','warnings.warn','keyword.iskeyword','keyword.issoftkeyword'))","""     if k=='opentelemetry.semconv._incubating.attributes.messaging_attributes':
      needed(isinstance(stmt,ast.ImportFrom) and not stmt.level and 'partition' in namespace)
      namespace[a.asname or a.name]=Sym('messaging_attributes')
      continue
     needed(k in ('warnings','keyword','warnings.warn','keyword.iskeyword','keyword.issoftkeyword'))""")
change(" namespace.update(env or {});events=", """ if env and 'partition' in env:priv['messaging_attributes']=Sym('messaging_attributes')
 namespace.update(env or {});events=""")
assert src[src.index('def kafka('):]==orig.read_text()[orig.read_text().index('def kafka('):]
sub=P('independent-audit')
subdir=n/sub
subdir.mkdir(exist_ok=True)
save(sub/'coverage.py',src.encode())
controls=load('extension/verification-inputs.json')
assert len(controls)==28
prior=load('scores-wide.json')
late=load('scores5.json')
data={};old={};members={}
for group,rows,tests in [('initial',prior['rows'],prior['results']),('revised',late['rows'],load('grades5-extension.json'))]:
 for r in rows:
  if r['id']<'h07':continue
  tag=r.get('match')or r['tag'];folder=P('sessions')/tag
  c=load(folder/'receipt.json')
  for idx,h in enumerate(c['hashes']):
   p=folder/f'submission-{idx+1}.json'
   assert sha((n/p).read_bytes())==h
   one,=load(p);data[h]=one;old[h]=tests[h]
  for f in ('first','last'):members[group,r['host'],r['id'],r.get('arm','expanded'),f]=r[f]
save(sub/'batch.json',controls+list(data.values()))
def run(f):return json.loads(subprocess.check_output([sys.executable,'-B',f,sub/'batch.json'],cwd=n))
before=run(orig);after=run(sub/'coverage.py')
assert before[:28]==after[:28]and len(after)==len(before)==len(data)+28
print('All 28 controls identical. Unique wide submissions',len(data))
score={}
diff={}
for h,b,a in zip(data,before[28:],after[28:],strict=True):
 assert b==old[h]
 score[h]=a
 if a!=b:
  assert b['error']=='outside-bounded-checks'and b['id'] in ['h08','h13']
  diff[h]={'id':a['id'],'pass':a['pass'],'checks':sum(a['checks'])}
print('Graded additional',len(diff),'passed',sum(r['pass']for r in diff.values()))
report={}
for arm in ('plain','expansion-beta','expanded','expansion-reference','revised'):
 out={}
 for f in ('first','last'):
  use=[h for (g,t,i,a,stage),h in members.items() if stage==f and (('revised' if g=='revised'else a)==arm)]
  assert len(use)==14
  out[f]=[sum(score[h]['pass'] for h in use),sum(sum(score[h]['checks'])for h in use),sum(bool(score[h]['error'])for h in use)]
 report[arm]=out
 print(arm,out)
assert all(members['revised','codex','h12','expanded',f]==members['initial','codex','h12','plain',f] or
 score[members['revised','codex','h12','expanded',f]]==score[members['initial','codex','h12','plain',f]]for f in ('first','last'))
save(sub/'sensitivity.json',dict(controls=28,wide=report,added=diff,graded=score))
