import json, sys, collections
from pathlib import Path
def read(f): return json.loads(Path(f+'.json').read_text(encoding='utf8'))
def pair(g,rows):
 maps={(x['name'],x['arm'],x['key']):x['verdict'] for x in g}
 for r in rows:
  assert len(r['marks'])==2
  assert r['good']==all(x['F']=='supported' and x['A'] for x in r['marks'])
  r['passed']=maps.get((r['name'],r['arm'],r['key']),'missing')
  r['multi']=len({i['pr'] for i in r['sources'] if i.get('pr')})>1
 return rows
baseline=pair(read('gated'),read('scores')['details'])
mixed=pair(read('mixed-gate'),read('mixed-scores')['details'])
final=pair(read('linked-gated'),read('linked-scores')['details'])
base={x['arm']:[y for y in baseline if y['arm']==x['arm']] for x in baseline}
control=[x for x in mixed if x['arm']=='both']
variants={**base,'both':control,'uncut':[x for x in mixed if (x['arm']=='uncut' if x['name']=='novu' else x['arm']=='engine')],'linked':[x for x in mixed if x['name']!='novu' and x['arm']=='engine']+final}
summary=[]
for arm,rows in variants.items():
 for name in ('all','hono','novu','insforge','paparazzi'):
  r=[x for x in rows if name in ('all',x['name'])]
  recs=[]
  for n in {x['name'] for x in r}:
   file,sel=(n+'-trial',arm) if arm in ['v33','rev'] else (('linked-trial',arm) if arm=='linked' and n=='novu' else ('check-'+n,(arm if n=='novu' else 'both')))
   trial=next(x for x in read(file) if x['arm']==sel)
   recs.extend(read('runs/'+x['id']+'/receipt') for x in trial['costs'])
  assert len(recs)==len({x['id'] for x in recs})
  stats={'arm':arm,'name':name,'tokens':sum(x['usage']['input_tokens']+x['usage']['output_tokens'] for x in recs),'seconds':round(sum(x['ms'] for x in recs)/1000,1)}
  for tag,xs in [('',r),('gate_', [x for x in r if x['passed']=='keep']),('trial_', [x for x in r if x['passed']=='keep' and x['status']=='active'])]:
   stats.update({tag+k:v for k,v in {
     'n':len(xs),'good':sum(x['good'] for x in xs),'multi':sum(x['good'] and x['multi'] for x in xs),
     'faithful':sum(x['f'] for x in xs),'bad':sum(x['weak'] for x in xs),'both_bad':sum(all(j['F'] in ('overreach','contradicted') for j in x['marks']) for x in xs),
     'incomplete':sum(x['missing'] for x in xs),'replacements':sum(x['good'] and x['replacement'] for x in xs),
     'unique_sources':len({(x['name'],s['id']) for x in xs if x['good'] for s in x['sources']})}.items()})
  stats['gaps']=sum(x['passed']=='missing' for x in r)
  summary.append(stats)
  if name=='all' or arm in ('linked','v33'):
   print(*(stats[k] for k in 'arm name n good multi bad replacements gate_n gate_good gate_bad trial_good gaps tokens seconds'.split()))
if 'save' in sys.argv:
 with open('counts.json','x',encoding='utf8') as f:json.dump(summary,f,indent=2)
for x in final:
 if x['choice']:print(x['sources'][0].get('pr'),x['passed'],x['status'],x['marks'])
