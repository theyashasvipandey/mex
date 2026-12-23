# Offline audit. No model calls and no changes to saved scores.
import sys,hashlib,json,statistics,math,subprocess
from collections import Counter
from pathlib import Path
p=Path(__file__).resolve().parent
assert __debug__
def load(f):return json.loads((p/f).read_bytes())
def sha(b):return hashlib.sha256(b).hexdigest()
def digest(f):return sha((p/f).read_bytes())
def save(f,v):
 b=(json.dumps(v,indent=2,ensure_ascii=False)+'\n').encode()
 if (p/f).exists():assert (p/f).read_bytes()==b,f
 else:
  with (p/f).open('xb') as out:out.write(b)
def matched(rows):
 x={}
 for arm in arms:
  aa=[t for t in rows if t['arm']==arm]
  keys={(t['host'],t['id'])for t in aa}
  assert keys and len(aa)==len(keys)==len(rows)//4
  x[arm]={}
  for field in ['first','last']:
   f=field+'OK'
   n=sum(t[f] for t in aa)
   hard=sorted({t['id']for t in aa if not t[f]})
   x[arm][field]=dict(passCount=n,total=len(aa),checks=sum(t[field+'n']for t in aa),totalChecks=sum(len(cases[t['id']]['labels'])for t in aa),misses=sorted([t['host']+'/'+t['id']for t in aa if not t[f]]),both=len(aa)//2-len(hard),byHost={h:sum(t[f]for t in aa if t['host']==h)for h in hosts})
   if arm=='mex':continue
   def difference(a):
    u={(t['host'],t['id']):int(t[f])for t in rows if t['arm']==a}
    assert set(u)==keys
    return u
   base,new=difference(arm),difference('mex')
   pairs=[new[k]-base[k]for k in keys]
   perTask=[sum(new[h,id]-base[h,id]for h in hosts)for id in sorted(set(v[1]for v in keys))]
   x[arm][field].update(mexBetter=pairs.count(1),mexWorse=pairs.count(-1),same=pairs.count(0),
         tasksBetter=sum(v>0 for v in perTask),tasksWorse=sum(v<0 for v in perTask),tasksEven=perTask.count(0))
 return x
arms=['plain','beta2','mex','reference'];hosts=['claude','codex']
c1=load('holdout/cases.json');c2=load('extension/cases.json')
cases={q['id']:q for q in c1+c2}
assert len(cases)==len(c1)+len(c2)==13
assert len(set((q['repo'],q['parent'])for q in c1+c2))==len(cases)
assert digest('wave2/pins.json')=='926121a90ea1e7fbb34025a8dce86b377ddb55ccecba40aeadf73ba97201b14a'
for k,v in load('wave2/pins.json').items():assert digest(k)==v
sets={}; sample={}; links={}; sessions={}; outside=[]
translate={'delivery':'mex','expanded':'mex','expansion-beta':'beta2','expansion-reference':'reference'}
for cohort,stem in [('first','main-beta2-delivery-reference'),('replication','rep-refrep'),('additional','wide')]:
 rec=load('scores-'+stem+'.json')
 rows=[]
 for t in rec['rows']:
  if t['arm']=='fixed':continue
  v={**t,'arm':translate.get(t['arm'],t['arm'])}
  h=t['host']; arm=v['arm']; id=t['id']
  assert (id in {q['id']for q in c2})==(cohort=='additional')
  assert h in hosts and arm in arms
  key=t['match']or t['tag']
  d=Path('sessions')/key
  c=load(d/'receipt.json')
  assert c['ok']and c['status']==0 and c['id']==id and c['host']==h and c['tag']==key and t['receipt']==digest(d/'receipt.json')
  assert c['finished']and not c['denials']and c['model']==('gpt-6.2-sol' if h=='codex'else'claude-sonnet-5-5')
  assert c['hashes'][0]==t['first']and c['hashes'][-1]==t['last']
  for i,dg in enumerate(c['hashes'],1):assert digest(d/f'submission-{i}.json')==dg
  assert c['script']==digest('masked-client.mjs' if key.startswith('clean-')else 'client-wide.mjs' if cohort=='additional'else'client.mjs')
  assert c['server']==digest('workshop-wide.mjs' if cohort=='additional'else'workshop2.mjs')
  for f in ('first','last'):
   g=rec['results'][t[f]]
   assert v[f+'OK']==g['pass'] and v[f+'n']==sum(g['checks'])and g['id']==id
   assert len(g['checks'])==len(cases[id]['labels'])
   if g['error']:outside.append([cohort,id,arm,h,f,g['error']])
  sessions[key]=dict(cohort=cohort,calls=len(c['calls']),saves=len(c['hashes']),ms=c['ms'],receipt=t['receipt'])
  rows.append(v)
 sets[cohort]=rows
 sample[cohort]=matched(rows)
sample['distinct']=matched(sets['first']+sets['additional'])
def tables(arm,ids):
 r=load(arm+'/results.json')
 assert len(r)==len(ids)*4
 assert len(set((u['host'],u['role'],u['id'])for u in r))==len(r)
 assert {v['id']for v in r}==ids
 counts={}
 for h in ['claude-code','codex']:
  def role(side):return {v['id']:v for v in r if v['host']==h and v['role']==side}
  a=role('prompt');b=role('negative')
  assert set(a)==set(b)==ids
  pos={k for k in a if a[k]['hit']}; neg={k for k in b if b[k]['hit']}
  counts[h]={'hits':sorted(pos),'exposedOnNegative':sorted(neg),'clean':sorted(pos-neg),'promptLines':sum(len(v['body'])for v in a.values()),'negativeLines':sum(len(v['body'])for v in b.values())}
 return counts
for tag,q in [('rc4-live',c1),('beta2',c1),('expanded',c2),('expansion-beta',c2)]:links[tag]=tables(tag,{c['id']for c in q})
d0,d1=[load(tag+'/results.json')for tag in ('delivery','rc4-live')]
for u,v in zip(d0,d1,strict=True):
 assert all(u[k]==v[k]for k in ('id','role','host'))
 if u['role']=='prompt':assert u['body']==v['body']and not v['unrecorded']
print('Distinct tasks',len(cases),'underlying checks',sum(len(q['labels'])for q in cases.values()),'unique runs',len(sessions))
for arm,D in sample['distinct'].items():
 print(arm,[(D[k]['passCount'],D[k]['total'],D[k]['checks'],D[k]['totalChecks'])for k in ('first','last')],D['last']['byHost'])
print('outside or errors',len(outside))
for k,v in links.items():print(k,[(len(t['hits']),len(t['exposedOnNegative']),len(t['clean']))for t in v.values()])
save('matched.json',dict(byRun=sample,exposure=links,limitations=outside,sessions=sessions,checks={q['id']:q['labels']for q in cases.values()},primaryMembers=['first','additional']))
