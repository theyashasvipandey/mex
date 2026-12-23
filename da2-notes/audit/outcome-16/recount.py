"""Offline comparison with no client invocations. Requires adjacent pinned evidence."""
from pathlib import Path
import json,hashlib,collections,re,subprocess
x=Path(__file__).resolve().parent
j=x.parents[1]/'join'
if not __debug__:raise RuntimeError('Enable Python assertions')
def load(name):return json.loads((x/name).read_bytes())
def sha(b):return hashlib.sha256(b).hexdigest()
def digest(name):return sha((x/name).read_bytes())
def encode(obj):return json.dumps(obj,ensure_ascii=False,separators=(',',':'))
def terms(rec):return rec['id'],rec['role'],rec['host']
def stats(rows):
 return dict(positive=sum(t['role']=='prompt' and t['hit'] for t in rows),
 negative=sum(t['role']=='negative' and t['hit'] for t in rows),
 visible=[sum(len(t['body']) for t in rows if t['role']==side) for side in ('prompt','negative')])
frozen=load('v38/sources.json')
assert sha((x/'v38/sources.json').read_bytes())=='ce25a2ac5a0be1678aa20539d5092ea2ec76bca3a81380230ac2a658fdc6ea96'
assert all(digest('v38/'+k)==v for k,v in frozen['files'].items())
if (x/'sources.json').is_file():
 m=load('sources.json')
 for f,h in m['evidence'].items():assert digest(f)==h,f
 print('Verified hashes',len(m['evidence']))
 print('Working files changed since run',[k for k,v in m['files'].items() if not (j/k).is_file() or sha((j/k).read_bytes())!=v])
assert digest('cases.json')==load('cases-proof.json')['cases']=='66f136fb20d3e8614b3ba4e5c7aeed9fb68bd6d24b7d73f3c4ddb295915aebaa'
assert digest('grade.mjs')==load('cases-proof.json')['grading']
assert digest('reference-study/findings.json')=='c570ac61a92816b8c5b82e7ba6a94df1d5a1feecf382f4bb51ce6f371f5d6e77'
tasks={c['id']:c for c in load('cases.json')}
proof=load('cases-proof.json')['proof']
assert len(proof)==len(tasks)==7
assert all(p['before']['syntax'] and not p['before']['ok'] and p['after']['ok'] for p in proof)
print('Before and after checks',sum(sum(r['before']['checks']) for r in proof),sum(sum(r['after']['checks']) for r in proof))
for key,c in tasks.items():
 assert c['after'] not in c['raw'] and c['before'] in c['raw']
 assert c['inventories']['mex'][c['target']]['prs']==c['support'] or set(c['support'])==set(c['inventories']['mex'][c['target']]['prs'])
 for inv in c['inventories'].values():
  for n in inv.values():
   assert n['evidenceDay']<c['date'] and c['pr'] not in n['prs'] and len(n['ancestors'])==len(n['prs'])
pins={'previous':frozen['evidence']['current.exe'],'beta':frozen['evidence']['current.exe'],'changed':digest('candidate.exe'),'verified':digest('final.exe')}
assert pins['verified']=='4696dda85f62151d4f8d05e865080d56a8af6f1a5c5544b5c7881a1e9fd006e5'
assert pins['changed']=='7defc5b485d97545d71fcc3d502346740b216f06063ff18c84dd813e19fa73c8'
sets={}
for arm,pin in pins.items():
 stage=load(arm+'/stage.json')
 assert stage['lock']==digest('cases.json') and stage['pin']==pin and stage['script']==digest('native.mjs')
 rows=load(arm+'/results.json')
 index={terms(t):t for t in rows}
 assert len(index)==len(rows)==28
 diagnostics=collections.Counter()
 traces=0
 for key,c in tasks.items():
  prefix=arm+'/'+key+'/'
  data=load(prefix+'native.json')
  assert len(data)==4
  inv=c['inventories'][stage['arm']]
  verified=load(prefix+'verify.json')
  assert set(verified['inv'])==set(inv)
  for issue in (verified['diagnostics'] or {}).get('recent',[]):diagnostics[(issue['event'],issue['detail'])]+=1
  for t in data:
   record=index[terms(t)]
   assert digest(prefix+'native.json')==record['trace']
   assert t['calls'][1]['payload']['prompt']==c[t['role']]
   assert c['raw'] in json.dumps(t['calls'][-1]['payload'],ensure_ascii=False) or encode(c['raw'])[1:-1] in encode(t['calls'][-1]['payload'])
   lines=[s for w in t['calls'] if w['ev'].startswith('PostTool') for s in w['text'].splitlines() if 'mx_deep' in s]
   assert lines==record['body']
   assert all(w['rc']==0 and not w['blocked'] and not w['denied'] and not w['malformed'] for w in t['calls'])
   assert record['hit']==any(c['target'] in s and inv[c['target']]['claim'] in s for s in lines)
   assert len(record['ids'])==len(lines)
   for item in record['ids']:
    assert item in inv and any(e['id']==item and e['action']=='given' for e in record['entries'])
   traces+=len(t['calls'])
  for side in ['prompt','negative']:
   assert sorted(index[key,side,'codex']['body'])==sorted(index[key,side,'claude-code']['body'])
 assert traces==126
 sets[arm]=index
 counts=stats([t for t in rows if t['host']=='claude-code'])
 if arm=='beta':counts={'visible':counts['visible'],'target comparison':'different inventory IDs'}
 print(arm,counts,traces,'events',dict(diagnostics))
for key,out in sets['verified'].items():assert out['body']==sets['changed'][key]['body']
ref={u['task']:u['notes'] for u in load('reference-study/findings.json')['rows']}
assert set(ref)==set(tasks)
assert len(ref)==7
calls={}
totals=collections.defaultdict(collections.Counter)
sensitivity=load('sensitivity.json')
for tag in ['base','post','ref']:
 for suffix in ('','-final'):
  plan=load('models/'+tag+suffix+'.json')
  assert plan['cases']==digest('cases.json') and plan['script']==digest('solve.mjs') and plan['grade']==digest('grade.mjs')
  for req in plan['calls']:
   rec=load('models/runs/'+req['id']+'/receipt.json')
   assert rec['exit']==0 and not rec['activity'] and not rec['denials'] and not rec['reported'] and rec['plan']==sha(encode(req).encode())
   assert req['id'] not in calls
   calls[req['id']]=req
  for en in plan['entries']:
   req=en['req'];arm=en['arm'];key=en['cid']
   assert req==calls[req['id']]
   task=next(t for t in json.loads(req['input'])['tasks'] if t['key']==en['key'])
   assert task['source']==tasks[key]['raw'] and task['replace']==tasks[key]['before'] and task['task']==tasks[key]['prompt']
   host='codex' if en['client']=='codex' else 'claude-code'
   body=ref[key] if arm=='assisted' else [] if arm=='plain' else sets[arm][key,'prompt',host]['body']
   shown=[re.sub(r'( *\([^()]*\))+$','',s).strip() for s in body]
   assert shown==task['advisory'],[key,arm]
   if suffix:assert set(task['smoke'])=={'syntax','check','passed'} and task['smoke']['check']==tasks[key]['labels'][0]
 scores=load('models/'+tag+'-final-scores.json')
 for s in scores:
  arm=s['arm'];den=totals[arm]
  z=next(p for p in sensitivity['all'] if (p['cid'],p['client'],p['arm'])==(s['cid'],s['client'],arm))
  assert z['base']==s['ok']==all(s['checks'])
  den['n']+=1;den['first']+=int(z['initial']);den[s['client']]+=int(z['base'])
  den['strict']+=int(z['base']);den['command']+=int(z['acceptRunner']);den['both']+=int(z['outerHeadAndRunner'])
  den['adviceCharsBytes']+=z['adviceBytes']
  den['lookups']+=z['queries'];den['returned']+=z['returned']
print('Unique solver requests with receipts',len(calls))
for key,den in totals.items():
 assert den['n']==14
 print(key,dict(den))
transfer=load('transfer/candidate/comparison.json')
for h,u in transfer['hosts'].items():print('Transfer',h,u['groups']['all'])
tr=load('starttiming/run1/results.json')
assert tr['sessionCount']==224
print('Startup markers',[(k,sum(t['matchedReceipts'] for t in tr['arms'] if t['arm']==k))for k in 'AB'])
print('Faster starts',sum(t['fasterB'] for t in tr['paired']))

for folder,count in [('models',40),('reference-study',7)]:
 usage=collections.defaultdict(collections.Counter)
 for path in sorted((x/folder/'runs').glob('*/receipt.json')):
  rec=load(path)
  assert rec['exit']==0 and not rec['activity'] and not rec['denials'] and not rec['reported'] and rec['response']
  u=usage[rec['family']]
  u['calls']+=1
  u.update({k:v for k,v in rec['usage'].items() if type(v)==int})
 assert sum(t['calls'] for t in usage.values())==count
 print(folder,'reported usage',{k:dict(v) for k,v in usage.items()})
def normalize(v):
 if isinstance(v,dict):return {k:normalize(i) for k,i in v.items()}
 if isinstance(v,list):return [normalize(i) for i in v]
 if isinstance(v,str):return re.sub(r'\[mex [0-9a-f]{24}\]','[mex RECEIPT]',v)
 return v
def raw_calls(tag):
 result={}
 root=x/'transfer'/tag
 summary=load(root/'summary.json')
 assert summary['events']==144 and summary['locked']==digest('transfer/locked.json')
 assert summary['binary']==pins[{'baseline':'previous','candidate':'changed'}.get(tag,'verified')]
 for name in sorted(summary['files']):
  f=root/name/'traces.json'
  assert digest(f)==load(f.parent/'mechanics.json')['traces']
  for row in load(f):
   for idx,c in enumerate(row['calls']):
    c['payload']['transcript_path']=str(Path(c['payload']['transcript_path']).relative_to(root))
    key=(name,row['id'],idx)
    assert key not in result and c['rc']==0 and not c['malformed']
    for field in ('raw','text','channels'):c[field]=normalize(c[field])
    result[key]=c
 assert len(result)==144
 return result
control=raw_calls('baseline')
for tag in ['candidate','guarded','quiet']:
 data=raw_calls(tag)
 assert data.keys()==control.keys()
 assert all(control[k]['payload']==c['payload'] for k,c in data.items())
 drift=sum(control[k]!=c for k,c in data.items())
 if tag in ('candidate','quiet'):assert drift==0
 print('Transfer against prior hook',tag,'different events',drift)
 for h,t in load('transfer/'+tag+'/summary.json')['hosts'].items():
  print(h,t['matched']['all'],'warnings',len(t['errorCases']))
r=load('regression/compare.json')
assert r['pin']==pins['changed'] and r['oldpin']==pins['previous']
assert all(not e['changes'] and not e['changedEvents'] and not e['permissionDiff'] for e in r['edits'])
print('Unchanged restore and probe events',sum(t['events'] for t in r['edits']))
a=load('regression/finalrepeat/audit.json')
assert a['binary']==pins['verified'] and not a['vsCandidateClaudeDrift']
assert a['summary']['events']==72 and not a['summary']['errorCases']
print('Final Novu Codex subset',a['summary']['events'],'events',a['summary']['fullUseful'],'hits',a['summary']['fullTargetNegative'],'false alarms')
legacy=load('legacy/quiet.json')
assert legacy['binary']==pins['verified'] and legacy['primary']==pins['changed']
groups=list(legacy['groups'].values())
assert len(groups)==3 and all(not g['warnings'] and not g['gamma']['raw'] and g['starts']==g['sessions'] for g in groups)
print('Final historical subsets',sum(g['events'] for g in groups),'events',sum(len(g['candidate']['raw']) for g in groups),'restorations')
for name in ('strict','command','both'):
 print(name,'pass counts', {k:v[name] for k,v in totals.items()})
paired={}
for row in sensitivity['all']:
 pos=(row['cid'],row['client'])
 bucket=paired.setdefault(pos,{})
 assert row['arm'] not in bucket
 bucket[row['arm']]=row['base']
assert len(paired)==14 and all(len(b)==5 and len(set(b.values()))==1 for b in paired.values())
print('Strict outcome flips',0)
