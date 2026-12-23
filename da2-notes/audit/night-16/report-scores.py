"""Summarize recorded sessions. Keep repeated and adapted results separate."""
from pathlib import Path as P
from collections import Counter
import os,hashlib,statistics,json
os.chdir(P(__file__).resolve().parent)
assert __debug__
def file(f):return json.loads(P(f).read_bytes())
def dig(p):return hashlib.sha256(P(p).read_bytes()).hexdigest()
def save(f,data):
 p=P(f);b=(json.dumps(data,indent=2,ensure_ascii=False)+'\n').encode()
 if p.exists():assert p.read_bytes()==b
 else:
  with p.open('xb')as stream:stream.write(b)
mapping={'expanded':'mex','delivery':'mex','expansion-beta':'beta2','expansion-reference':'reference'}
cases={r['id']:r for q in ('holdout','extension') for r in file(q+'/cases.json')}
assert len(cases)==13
groups={}
for group,stem in [('first','main-beta2-delivery-reference'),('additional','wide'),('replication','rep-refrep')]:
 groups[group]=[{**v,'arm':mapping.get(v['arm'],v['arm']),'cohort':group} for v in file('scores-'+stem+'.json')['rows']if v['arm']!='fixed']
all5=file('scores5.json')['rows']
keys=lambda a:{(r['id'],r['host']) for r in a}
def measure(label,setup,rep):
 base=groups['replication']if rep else groups['first']+groups['additional']
 arms=['plain','beta2','mex','reference']
 pool={k:[r for r in base if r['arm']==k]for k in arms}
 if setup:pool['mex']=[r for r in all5 if (r['cohort']=='replication')==rep]
 assert all(len(rows)==len(keys(rows))==(12 if rep else 26)and keys(rows)==keys(pool['plain']) for rows in pool.values())
 data={}
 for arm,rows in pool.items():
  v=data[arm]={}
  for f in ('first','last'):
   def score(a):return {(r['host'],r['id']):int(r[f+'OK'])for r in pool[a]}
   a=score(arm);m=score('mex')
   delta={k:m[k]-a[k]for k in a}
   byID={id:sum(z for (_,i),z in delta.items()if i==id) for h,id in a}
   def outcomes(d):return {k:sum((v>0)-(v<0)==j for v in d.values())for j,k in ((1,'better'),(0,'same'),(-1,'worse'))}
   v[f]=dict(passes=sum(a.values()),total=len(a),checks=sum(r[f+'n'] for r in rows),denominator=sum(len(cases[r['id']]['labels'])for r in rows),
        bothHosts=sum(all(a[h,i]for h in ('claude','codex'))for i in byID),byRepo={s:[sum(t),len(t)]for s in sorted({cases[i]['repo']for i in byID}) if (t:=[z for (h,i),z in a.items()if cases[i]['repo']==s])},
        misses=[h+'/'+i for (h,i),z in a.items()if not z],mexVsArm=outcomes(delta),pairedByTask=outcomes(byID),
        mexWins=[h+'/'+i for (h,i),z in delta.items() if z>0],mexLosses=[h+'/'+i for (h,i),z in delta.items() if z<0])
  v['corrected']=sum(r['lastOK'] and not r['firstOK']for r in rows)
  v['lost']=sum(r['firstOK'] and not r['lastOK']for r in rows)
  v['work']={}
  for h in ('claude','codex'):
   records=[]
   for r in rows:
    if h!=r['host']:continue
    tag=r.get('match') or r['tag'];p='sessions/'+tag+'/receipt.json';c=file(p)
    assert c['ok']and not c['denials']and c['id']==r['id'] and dig(p)==r['receipt']
    assert all(u['name']in ['read_source','find_text','save_patch']for u in c['calls'])
    records.append(c)
   tokens=Counter()
   for c in records:
    u=c['usage'];tokens.update({k:n for k,n in u.items()if k.endswith('tokens') and type(n)==int})
   v['work'][h]=dict(first=sum(r['firstOK']for r in rows if r['host']==h),last=sum(r['lastOK']for r in rows if r['host']==h),
      lookups=sum(sum(t['name']!='save_patch'for t in c['calls'])for c in records),secondSave=sum(len(c['hashes'])>1 for c in records),medianMs=statistics.median(c['ms']for c in records),totalMs=sum(c['ms']for c in records),tokens=tokens)
 print(label,[(arm,v['first']['passes'],v['last']['passes'],v['last']['checks']) for arm,v in data.items()])
 return data
def align():
 plans=file('inputs6.json')['rows']; rows=[]
 for p,r in zip(plans,all5,strict=True):
  assert all(r[k]==p[k] for k in ('id','cohort','host'))
  if p['tag']==r['tag']:
   assert p['prompt']==r['prompt'];rows.append(r);continue
  prior,=[t for t in groups['additional']if t['arm']=='plain'and t['id']==p['id']and t['host']==p['host']]
  assert p['prompt']==prior['prompt'] and p['tag']==prior['tag'] and prior['signature']==p['signature']
  rows.append(prior)
 return rows
profiles={name:measure(name,adapt,rep) for name,adapt,rep in [('development',False,False),('replication',False,True),('revised',True,False),('revisedRepeat',True,True)]}
all5=align()
profiles['final']=measure('final',True,False)
profiles['finalRepeat']=measure('finalRepeat',True,True)
exposure={}
for tag,files in [('beta2',['beta2','expansion-beta']),('development',['rc4-live','expanded']),('revised',['rc5-live','rc5-wide']),('final',['rc6-live','rc6-wide'])]:
 rows=[r for group in files for r in file(group+'/results.json')]
 assert len(rows)==52
 dest=exposure[tag]={}
 for h in ('claude-code','codex'):
  pos,neg=({r['id']:r for r in rows if r['host']==h and r['role']==role} for role in ('prompt','negative'))
  assert set(pos)==set(neg)==set(cases)
  true={i for i,v in pos.items()if v['hit']};wrong={i for i,v in neg.items()if v['hit']}
  dest[h]=dict(positive=sorted(true),negative=sorted(wrong),clean=sorted(true-wrong),silent=sorted(i for i in true if not neg[i]['body']),
   promptLines=sum(len(r['body'])for r in pos.values()),negativeLines=sum(len(r['body'])for r in neg.values()),noReceipt=sum(bool(r['unrecorded'])for r in [*pos.values(),*neg.values()]))
 print(tag,[(len(v['positive']),len(v['negative']),len(v['clean']))for v in dest.values()])
save('outcomes.json',dict(profiles=profiles,exposure=exposure))
