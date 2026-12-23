from pathlib import Path as P
import json,subprocess,sys,hashlib
assert __debug__
def load(p):return json.loads(P(p).read_bytes())
def sha(b):return hashlib.sha256(b).hexdigest()
def digest(p):return sha(P(p).read_bytes())
def save(f,data):
 b=(json.dumps(data,indent=2,ensure_ascii=False)+'\n').encode()
 p=P(f)
 if p.exists():assert p.read_bytes()==b
 else:
  with p.open('xb')as s:s.write(b)
assert digest('patch5.json')==sys.argv[1]
plan=load('patch5.json')
assert plan['script']==digest('patch5.mjs')and plan['scorer']==digest('score5.py')
for path,h in plan['files'].items():assert digest(path)==h
rows=plan['rows']
for src in ('holdout','extension'):
 batch=[r for r in rows if r['src']==src];tested={}
 for r in batch:
  d=P('sessions')/r['tag'];f=d/'receipt.json'
  c=load(f)
  prior=load(P('sessions')/r['prior']/'receipt.json')
  assert c['finished']and c['ok']and c['status']==0 and not c['denials']
  assert c['model']==('gpt-6.2-sol' if r['host']=='codex' else 'claude-sonnet-5-5')
  assert c['system']==prior['system']==digest(d/'rules.txt')
  assert c['prompt']==r['prompt'] and c['tag']==r['tag'] and c['host']==r['host'] and c['id']==r['id']
  assert c['server']==digest(r['workshop'])and c['script']==digest(r['runner'].removeprefix('rc5-') if r['reuse'] else r['runner'])
  a=[v for v in c['calls']if v.get('saved')]
  assert len(c['calls'])<=6 and len(a)==len(c['hashes'])and 1<=len(a)<=2
  for i,h in enumerate(c['hashes']):
   fn=d/f'submission-{i+1}.json'
   assert digest(fn)==h
   request,=load(fn)
   assert request['id']==r['id'] and sha(request['code'].encode())==a[i]['code']
   tested[h]=request
  r.update(first=c['hashes'][0],last=c['hashes'][-1],smoke=[v['smoke']for v in a],receipt=digest(f),calls=len(c['calls']))
 f='submissions5-'+src+'.json'
 save(f,list(tested.values()))
 grades=dict(zip(tested,json.loads(subprocess.check_output([sys.executable,'-B',src+'/grade.py',f])),strict=True))
 save('grades5-'+src+'.json',grades)
 for r in batch:
  for field,i in [('first',0),('last',-1)]:
   score=grades[r[field]]
   assert score['id']==r['id']and score['smoke']==r['smoke'][i]
   r[field+'OK']=score['pass'];r[field+'n']=sum(score['checks']);r[field+'error']=score['error']
   if r['reuse']:
    old=load('scores-'+dict(first='main-beta2-delivery-reference',replication='rep-refrep',additional='wide')[r['cohort']]+'.json')
    assert old['results'][r[field]]==score
for rep in (False,True):
 a=[r for r in rows if (r['cohort']=='replication')==rep]
 print('repeat'if rep else 'primary',len(a))
 for f in ('first','last'):
  print(f,sum(r[f+'OK']for r in a),sum(r[f+'n']for r in a),'misses',[(r['id'],r['host'],r[f+'error'])for r in a if not r[f+'OK']])
save('scores5.json',dict(pin=sys.argv[1],rows=rows))
