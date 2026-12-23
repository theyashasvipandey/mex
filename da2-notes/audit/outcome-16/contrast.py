"""Inspect frozen historic answers against parent evidence without calling either model."""
from pathlib import Path
import json, hashlib
from lock import load, show, store
base=Path(__file__).resolve().parent
if not __debug__:raise RuntimeError('Enable Python assertions')
def get(f):return load(base/f)
def digest(s):return hashlib.sha256(s.encode()).hexdigest()
qs={q['id']:q for q in get('cases.json')}
flags={(t['arm'],t['client'],t['cid']):t for t in get('sensitivity.json')['all']}
package=next(q for q in qs.values() if q['pr']==13582)
repo,rev=package['repo'],package['parent']
manifest=show(repo,rev,package['f'])
sibling=show(repo,rev,'packages/react/package.json')
assert manifest.count(package['before'])==1
fields=['@testing-library/dom','@testing-library/react','jsdom','react','react-dom','vitest']
def declared(raw):
 d=json.loads(raw)
 return {section:[n for n in fields if n in d.get(section,{})] for section in ['devDependencies','dependencies','peerDependencies']}
evidence=next(u for u in get('reference-study/frozen.json')['tasks'] if u['task']==package['id'])['call']['input']
ref=next(u for u in get('reference-study/findings.json')['rows'] if u['task']==package['id'])['notes']
reminder=package['inventories']['mex'][package['target']]['claim']
def finds(text):return {n:n in text.lower() for n in ['vitest','jsdom','react-dom','@testing-library']}
p=dict(rev=rev,manifest=digest(manifest),sibling=digest(sibling),before=declared(manifest),
 neighbor=declared(sibling),merged=declared(manifest.replace(package['before'],package['after'])),
 earlierInput=finds(evidence),advisory=finds(reminder),assisted=finds('\n'.join(ref)))
out=dict(package=p,answers=[],changes={})
for stage in ['base','post','ref']:
 entries=get('models/'+stage+'-final.json')['entries']
 for s in get('models/'+stage+'-final-scores.json'):
  k,c,arm=s['cid'],s['client'],s['arm']
  original=next(e for e in entries if (e['arm'],e['cid'],e['client'])==(arm,k,c))
  req=original['req']
  assert req['id']==s['request']
  task=next(row for row in json.loads(req['input'])['tasks'] if row['key']==s['key'])
  code=next(a['code'] for a in json.loads(get('models/runs/'+req['id']+'/receipt.json')['response']) if a['key']==s['key'])
  q=qs[k]
  flagsFor=flags[arm,c,k]
  err=[n for n,ok in zip(q['labels'],s['checks'],strict=True) if not ok]
  assert flagsFor['base']==s['ok']==(not err)
  row=dict(task=k,client=c,arm=arm,request=req['id'],strictFailures=err,lookupCount=len(task['lookups']),reply=digest(code))
  if q['pr']==13582:
   parsed=json.loads(manifest.replace(q['before'],code))
   row.update(command=parsed['scripts']['test'],missingDev=[n for n in fields if not parsed['devDependencies'].get(n)])
  if q['pr']==5738:
   row.update(parentThrows=q['raw'].count('throw PATH_ERROR'),mappingSeen=any('PATH_ERROR' in l and 'new UnsupportedPathError' in l for l in task['lookups']))
  out['answers'].append(row)
  if flagsFor['initial']!=s['ok']:
   out['changes'].setdefault(arm,[]).append([k,c,flagsFor['initial'],s['ok']])
assert len(out['answers'])==70
print('Manifest inputs',p)
for r in out['answers']:
 if r['arm']=='changed' and (r['strictFailures'] or 'mappingSeen' in r):
  print({k:v for k,v in r.items() if k not in ('request','reply','arm')})
print('From first to final',out['changes'])
store('contrast.json',out)
