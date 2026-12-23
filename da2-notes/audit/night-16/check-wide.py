# Read only frozen cases, receipts, calls and private saved code. No model.
import sys,subprocess,json,hashlib
from pathlib import Path as P
root=P(__file__).parent
def load(f):return json.loads((root/f).read_bytes())
def sha(b):return hashlib.sha256(b).hexdigest()
def digest(f):return sha((root/f).read_bytes())
def save(f,item):
 p=root/f
 b=(json.dumps(item,indent=2,ensure_ascii=False)+'\n').encode()
 if p.exists():assert p.read_bytes()==b
 else:p.write_bytes(b)
assert __debug__
assert digest('extension/locked.json')=='ae75e2ab9343e9215aa4fa06b49e907c75bc4eb4ea2a3e0647796414a8543429'
for f,h in load('extension/locked.json')['sources'].items():assert digest('extension/'+f)==h
cases=load('extension/cases.json')
keys=[q['id']for q in cases]
plans=['wide']
assert len(sys.argv)==1
rows=[]; tested={}; usage={}
for host in ('claude','codex'):
 for arm in plans:
  plan=load(f'sessions/balanced-{host}.json')
  for f,h in plan['correction'].items():assert digest(f)==h
  assert plan['runner']==digest('client-wide.mjs') and plan['workshop']==digest('workshop-wide.mjs') and plan['script']==digest('balanced.mjs')
  assert plan['cases']==digest('extension/cases.json')
  for r in plan['rows']:
   assert r['id'] in keys
   tag=r['match'] or r['tag']
   if r['match']:assert any(z['signature']==r['signature'] and z['host']==host and z['id']==r['id'] and z['tag']==r['match'] for z in rows)
   folder=P('sessions')/tag
   c=load(folder/'receipt.json')
   assert c['host']==host and c['ok'] and c['id']==r['id'] and c['status']==0 and not c['denials']
   assert c['prompt']==r['prompt'] and c['tag']==tag
   assert c['finished'] and c['model']==('gpt-6.2-sol' if host=='codex'else'claude-sonnet-5-5')
   assert c['script']==(digest('masked-client.mjs') if tag.startswith('clean-') else plan['runner']) and c['server']==plan['workshop']
   assert 1<=len(c['hashes'])<=2
   assert len(c['calls'])<=6 and all('error' not in it or it['name']!='save_patch' for it in c['calls'])
   calls=[a for a in c['calls'] if a.get('saved')]
   assert len(calls)==len(c['hashes'])
   ids=[]
   for i,h in enumerate(c['hashes']):
    name=folder/f'submission-{i+1}.json'
    assert digest(name)==h
    a,=load(name)
    assert a['id']==c['id'] and calls[i]['code']==sha(a['code'].encode())
    tested[h]=a
    ids.append(h)
   if not r['match']:usage[tag]={'elapsed':c['ms'],'usage':c['usage'],'calls':len(c['calls']),'saved':len(calls)}
   rows.append(dict(**r,receipt=digest(folder/'receipt.json'),first=ids[0],last=ids[-1],smoke=[a['smoke']for a in calls]))
stem='-'.join(plans)
f='grades-'+stem+'.json'
save(f,list(tested.values()))
res=json.loads(subprocess.check_output([sys.executable,'-B','extension/grade.py',f],cwd=root))
scores=dict(zip(tested,res,strict=True))
for row in rows:
 for field in ['first','last']:
  result=scores[row[field]]
  assert result['id']==row['id'] and result['smoke']==row['smoke'][0 if field=='first' else -1]
  row[field+'OK']=result['pass']
  row[field+'n']=sum(result['checks'])
for arm in dict.fromkeys(t['arm'] for t in rows):
 a=[r for r in rows if r['arm']==arm]
 assert len(a)==2*len(cases)
 print(arm,'first',sum(v['firstOK']for v in a),'final',sum(v['lastOK']for v in a),'checks',sum(v['lastn']for v in a),'/'+str(sum(len(q['labels']) for q in cases)*2),'claude/gpt',' / '.join(''.join('+' if r['lastOK']else '-' for r in a if r['host']==h) for h in ['claude','codex']))
print('unique sessions',len(usage),'saves',sum(t['saved']for t in usage.values()),'tool calls',sum(t['calls']for t in usage.values()))
save('scores-'+stem+'.json',{'rows':rows,'usage':usage,'results':scores,'script':digest('check-wide.py')})