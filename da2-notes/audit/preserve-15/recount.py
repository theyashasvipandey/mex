"""Read existing evidence. No writes, subprocesses, clients, historical loaders or database opens."""
from pathlib import Path
from collections import Counter
import json, hashlib
root=Path(__file__).resolve().parent
old=root.parent/'hono-novu-14'
last=root.parent/'decisions-15'/'full'
def load(p):return json.loads(p.read_bytes())
replay=load(root/'final-replay2.json')
verified=load(root/'delivery/verified-v35/paired.json')
exposure=load(root/'delivery/delivery-diagnostics.json')['arms']
inventory=load(root/'grade/tasks-v35-both-pool.json')['summaries']
out={}
for rev in ['beta','candidate','v34','v35']:
 counts=Counter()
 for repo in ['hono','novu']:
  folder={'beta':old/('rerun-beta-hono-claude-code' if repo=='hono' else 'beta-novu-claude-code'),
          'candidate':old/f'candidate-{repo}-claude-code','v34':last/f'v34-{repo}-claude-code',
          'v35':root/f'measure/v35-{repo}-claude-code'}[rev]
  j=load(folder/'results.json')
  entries={e['id']:e for e in j['entries']}
  scores=load(root/'grade'/f'v35-{repo}-pool'/f'{repo}-scores.json')
  rows=[s for s in scores if s['rev']==rev]
  assert len(entries)==len(rows) and set(entries)=={s['id'] for s in rows}
  assert all(s['complete'] and s['gradesFrom']=='fresh' for s in rows)
  held=set()
  if rev=='v35':
   check=replay[repo]
   assert check['batches']==check['matched'] and check['seen']==check['exact'] and not check['change']
   assert {e[1] for e in check['unmatched']}=={s['id'] for s in rows if s['category']=='recent'}
   held={x['id'] for x in check['status']}
   assert held==set(verified['projects'][repo]['changedNotes'])
   assert all(x['stored']==x['before']=='active' and x['after']=='proposed' for x in check['status'])
   assert all(not s['both'] for s in rows if s['id'] in held)
  matched={s['id'] for s in rows if s['both']}
  counts.update(saved=len(entries),passing=len(matched),held=len(held))
  for s in rows:
   cat=s['category']; counts[cat]+=1
   ok=int(s['both']); counts[cat+'Pass']+=ok
   active=s['status']=='active' and s['id'] not in held
   counts['active']+=int(active)
   counts['activePass']+=int(active)*ok
   counts['active'+cat]+=int(active)
   counts['active'+cat+'Pass']+=int(active)*ok
  proofs=[r for r in j['review'] if r['proven']]
  multiple=[r for r in j['review'] if r.get('support',0)>1]
  counts.update(tokens=j['stats']['total']['tokens'],reference=j['stats']['total']['dollars'],calls=j['stats']['total']['calls'],
                premium=j['stats']['claude-opus-5-5']['tokens'],estimate=j['estimate'],observations=j['observationCount'],
                proven=len(proofs),provenPass=sum(r['entryId'] in matched for r in proofs),
                multiple=len(multiple),multiplePass=sum(r['entryId'] in matched for r in multiple))
 summary=next(s for s in inventory if s['rev']==rev)['all']
 assert summary['both']==exposure[rev]['poolVotes']['available']
 score=exposure[rev]['directAndInventory']
 seen=score['directVerified']; full=score['directWithoutLocator']
 if rev=='v35':
  assert seen==verified['after']['verified'] and full==verified['after']['verifiedWithoutLocator']
  assert verified['summary']['strictRelevantWithoutLocatorTasks']==len(full)
  assert verified['strictInventory']==dict(saved=counts['saved'],passing=counts['passing'],activePassing=counts['activePass'])
 counts.update(available=summary['both'],shownIDs=summary['sent'],verified=len(seen),full=len(full))
 out[rev]=dict(counts)
out['writer']={}
controlled=load(root/'controlled/summary.json')['summaries']
for arm in ['beta','v35']:
 rows=[x for x in controlled if x['arm']==arm]
 assert len(rows)==4 and all(r['complete'] for r in rows)
 ledger={k:sum(x[k] for x in rows) for k in ['raw','multiPR','calls','candidates','candidateMultiPR','tokens','dollars']}
 stats=next(x for x in load(root/'controlled/verdicts.json')['stats'] if x['arm']==arm)
 assert stats['n']==ledger['candidates'] and stats['invalid']==0
 ledger.update({k:stats[k] for k in ['good','partial','goodPartial','multiPRGood','uniqueGoodPRs']})
 out['writer'][arm]=ledger
assert sum(out[k]['saved'] for k in ['beta','candidate','v34','v35'])==395
assert out['v35']['held']==6
assert load(root/'pattern/gate-out.json')['verdict']['results'][0]['verdict']=='keep'
assert load(root/'pattern/start.json')['routed']['proven']
print(json.dumps(out,indent=2))
