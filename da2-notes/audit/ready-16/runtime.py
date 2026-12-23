"""Score only tasks with discriminating controls. No source execution, network or model."""
from pathlib import Path
import json,hashlib,collections,subprocess,sys,difflib,re
root=Path(__file__).resolve().parent
old=root.parent/'night-16'
assert __debug__
def sha(b):return hashlib.sha256(b).hexdigest()
def load(p):return json.loads(p.read_bytes())
arms=['plain','beta2','reference','mex']
tasks={}
seen=set()
for group in ['click-check','sql-check','otel-check']:
 d=root/group
 subprocess.run([sys.executable,'-B',str(d/'grade.py')],check=True,stdout=subprocess.PIPE,cwd=d)
 scores=load(d/'scores.json')
 assert scores['fixtures']==sha((d/'fixtures.json').read_bytes())
 fixture=load(d/'fixtures.json')
 for task,case in fixture.items():
  t=scores['byTask'][task]
  assert task not in tasks and task not in seen
  seen.add(task)
  assert t['positive']['passed'] and t['sensitive']==(task!='h11')
  assert {(v['host'],v['arm'])for v in t['results']}=={(h,a)for h in ['claude','codex']for a in arms} and len(t['results'])==8
  for v in t['results']:
   path=old/'sessions'/v['tag']
   file,=[p for p in path.glob('submission-*.json') if sha(p.read_bytes())==v['digest']]
   item,=load(file)
   assert item['id']==task
   code=item['code']
   if group=='sql-check':code=case['files'][case['path']].replace(case['fragment'],code)
   assert case['patches'][v['key']]==code
   if task=='h03' and v['host']=='codex' and v['arm'] in ('mex','beta2'):
    v['snippet']=item['code']
  if t['sensitive']:tasks[task]=t
assert len(seen)==10 and len(tasks)==9
totals={}
for arm in arms:
 pool=[(task,v) for task,t in tasks.items() for v in t['results']if v['arm']==arm]
 assert len(pool)==18
 totals[arm]=dict(n=len(pool),passed=sum(v['passed']for task,v in pool),static=sum(v['static']for task,v in pool),changed=[(task,v['host'],v['static'],v['passed'])for task,v in pool if v['passed']!=v['static']])
pair={a:next(v for v in tasks['h03']['results'] if v['arm']==a and v['host']=='codex')for a in ['mex','beta2']}
beta=pair['beta2']['snippet']
mex=pair['mex']['snippet']
delta='        Ref("DelimiterGrammar", optional=True),\n'
assert beta.count(delta)==1 and beta.replace(delta,'')==mex
assert pair['mex']['passed'] and not pair['beta2']['passed']
def original(tag):
 v,=[v for v in load(old/tag/'results.json') if (v['id'],v['host'],v['role'])==('h03','codex','prompt')]
 return v['body']
assert original('delivery')==original('rc5-live') and original('beta2')==[]
advice=original('delivery')
assert sum('Leave statement terminators' in line for line in advice)==1
d=root/'otel-check/boundary'
direct={}
grpc=fixture['h11']
for line in (d/'rows.jsonl').read_text().splitlines():
 v=json.loads(line)
 log=(d/('h11-'+v['key'][:12]+'.log')).read_bytes()
 assert sha(log)==v['log']
 good=v['key']!=grpc['negative']
 assert v['rc']==int(not good) and (b'6 passed' if good else b'2 failed, 4 passed')in log
 direct[v['key']]=good
assert sorted(direct)==sorted(grpc['patches'])
result=dict(arms=totals,included=sorted(tasks),dropped=['h11'],outside=['h04','h05','h13'],h03=dict(delta=delta,reminders=len(advice),logs={k:v['log']for k,v in pair.items()}),localGrpc=direct)
print(totals)
print(result['h03'])
dst=root/'runtime.json'
b=(json.dumps(result,indent=2)+'\n').encode()
if dst.exists():assert dst.read_bytes()==b
else:
 assert sys.argv[1:]==['seal']
 with dst.open('xb') as f:f.write(b)
