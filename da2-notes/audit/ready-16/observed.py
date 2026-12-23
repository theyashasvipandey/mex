"""Offline only. Python 3.11+ with assertions enabled. No checkout or model calls."""
import json,hashlib,pathlib,collections,sys
assert __debug__
r=pathlib.Path(__file__).resolve().parent;n=r.parent/'night-16'
def load(f):return json.loads(f.read_bytes())
def sha(f):
 with f.open('rb')as fd:return hashlib.file_digest(fd,'sha256').hexdigest()
def save(k,z):
 b=(json.dumps(z,indent=2,ensure_ascii=False)+'\n').encode()
 if (r/k).exists():assert b==(r/k).read_bytes(),k
 else:
  assert sys.argv[1:]==['seal']
  with (r/k).open('xb')as file:file.write(b)
def summarize(group):
 assert group and all(q['complete'] for q in group)
 active=[q for q in group if q['status']=='active']
 a=len(active);both=sum(q['both']for q in active);either=sum(q['either']for q in active)
 return dict(saved=len(group),active=a,both=both,split=either-both,neither=a-either,
  share=round(100*both/a,2),allAccepted=sum(q['both']for q in group),
  noPrimaryQuote=sum(not q['validQuote'] for q in active))
def score(where,name,tag,job,mode='reuse'):
 run=load(job/'results.json')
 data=load(where/(tag+'-'+name+'-'+mode)/(name+'-scores.json'))
 assert run['state']=='done with gaps' and run['jobTokens']<=run['limit']
 group=[q for q in data if q['rev']==tag];published=summarize(group)
 assert len(group)==len(run['entries'])
 metered=sum(sum(c[k]for k in ('input','cache_write','cache_read','output')) for c in run['calls']if not c['estimated'])
 assert metered==run['stats']['total']['tokens']
 counts=run['counts']
 res=dict(sources=run['sources'],saved=published,calls=len(run['calls']),metered=metered,ledger=run['jobTokens'],reserved=run['jobTokens']-metered,
  estimate=run['estimate'],ceiling=run['limit'],gapLines=len(run['gaps']),review={'calls':counts.get('calls.scope-review',0),'tokens':counts.get('tokens.scope-review',0),'changed':counts.get('scope-narrowed',0)})
 if tag=='v40':res['beta2']=summarize([q for q in data if q['rev']=='beta'])
 if name=='opensandbox':res['prose']=summarize([q for q in group if q['category']!='mined'])
 return res
learn={}
for repo in ('hono','novu'):
 a=learn[repo]={}
 for root,tag in [(n,'v40'),(r,'v41')]:
  a[tag]=score(root/('grading'+tag[1:]),repo,tag,root/'full'/(tag+'-'+repo+'-claude-code'))
 a['v42']=score(r/'final42',repo,'v42',r/'final42'/('v42-'+repo+'-claude-code'))
 a['fixedOnly']=load(r/('narrow-'+repo)/'scored.json')['overview']
for repo in ('xls','opensandbox'):
 learn[repo]={'v42':score(r/'additional42',repo,'v42',r/'additional42'/('v42-'+repo+'-claude-code'),'fresh')}
for repo,d in learn.items():
 for tag,z in d.items():
  if tag=='fixedOnly':continue
  print(repo,tag,z['saved']['both'],z['saved']['active'],z['metered'],z['reserved'])
a=load(r/'final42/v42-novu-reuse/novu-scores.json')
miss=[q for q in a if q['key']=='52d395']
assert len(miss)==1 and miss[0]['both'] and miss[0]['status']=='active'
assert sha(r/'final42/v42-novu-reuse/runs/missing-bfc74e5f2a3f29e5/receipt.json')=='2c94e19df558900a143995a64f14318a14cb0f609764a2dd8307763360766331'
def measure(rows):
 assert len(rows)==198
 pairs=[(q,next(t for t in rows if t['role']=='repeat' and t['sid']==q['sid']))for q in rows if q['role']=='first']
 assert len(pairs)==len({v['sid']for v,w in pairs})==36
 assert all(v['receipts']==int(v['hit']) and w['receipts']==int(v['hit'])+int(w['hit'])<=1 for v,w in pairs)
 return dict(first=sum(v['hit']for v,w in pairs),eventual=sum(v['hit']or w['hit']for v,w in pairs),errors=sum(bool(row['errors'])for row in rows),byDelay={k:sum(v['hit']for v,w in pairs if v['delay']==k)for k in (0,85,380)})

lock=measure(load(r/'quiet7/summary.json')['all'])
actual=load(r/'rc8-replay/readback.json')
session=actual['first']['sessions']
assert len(session)==52 and all(s['rc7Target']==s['previewTarget'] for s in session)
assert [s['key']for s in session if s['key'].endswith('/prompt')and s['preview']!=s['rc7']]==['h12/codex/prompt']
assert sha(r/'rc8.exe')==sha(r/'preview8.exe')=='65564bdccb704501731258fb531b2c7b6ac5bba2f257030fac11514a63063cd2'
answers=load(r/'advice-panel/supplemented.json')['table']
byHost={}
for host in ('codex','claude-code'):
 def measureHost(role):
  ids=[s['key'] for s in session if s['key'].endswith('/'+host+'/'+role)]
  assert len(ids)==13
  cards={q:[] for q in ids}
  for l in actual['first']['lines']:
   if l['key'] not in cards or l['status']!='same':continue
   votes={v['rating'] for v in answers[l['item']].values()}
   assert l['both']==(next(iter(votes))if len(votes)==1 else 'split')
   cards[l['key']].append(l['both'])
  return dict(n=len(cards),empty=sum(not v for v in cards.values()),items=sum(len(v)for v in cards.values()),
   direct=sum('direct'in v for v in cards.values()),unrelated=sum('unrelated'in v for v in cards.values()),
   cleanDirect=sum('direct'in v and 'unrelated'not in v for v in cards.values()),
   verdicts=collections.Counter(t for v in cards.values()for t in v))
 byHost[host]={role:measureHost(role)for role in ('prompt','negative')}
print('measured',byHost)
coding=load(n/'outcomes.json')['profiles']
prior={name:{k:[a['first']['passes'],a['last']['passes']] for k,a in coding[name].items()}for name in ('final','finalRepeat')}
save('observed.json',dict(learning=learn,receiptLockRC7=lock,rc8=byHost,first=actual['first']['count'],diagnostic=actual['diagnostic']['count'],
 earlierCoding=prior,historical=load(r/'retro/quality.json')['roll'],panel={k:v['results']for k,v in load(r/'advice-panel/measured.json').items()}))
