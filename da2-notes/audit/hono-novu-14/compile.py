from metrics import *
import statistics as st,hashlib,csv,math,html
read=lambda f:json.loads(Path(f).read_text(encoding='utf8'))
reports=Path('C:/Users/yasha/MEX/reports')
def clock(s):return '%d:%02d'%divmod(round(s),60)
def fmt(v):
 if v==None:return '—'
 if isinstance(v,int):return f'{v:,}'
 return str(v)
def cost(v):return '$'+format(v,'.3f')
def pct(n,d):return f'{n/d:.1%}' if d else '—'
def rate(s):return st.mean(s) if s else 0
def rowdata(h,judgments):
 rev,repo=h['rev'],h['repo']
 d=root/h['name'];provenance=read(repo+'-validated.json')[rev]
 ent=h['entries'];cx=Counter(h['counts']);s=h['stats']['total'];sec=h['seconds'];labels={x['id']:x for x in judgments if x['rev']==rev}
 assert len(ent)==len(labels) and all(e['id'] in labels for e in ent)
 judged=lambda method:sum(int(bool(method(labels[e['id']]))) for e in ent)
 quality=judged(lambda r:r['both'])
 assert quality<=len(ent)
 active=[x for x in ent if x['status']=='active']
 assert len(active)==h['outcome']['keptAutomatically']
 routes=Counter(e['review']['route'] for e in ent)
 n=len(ent)
 started=date(h['batches'][0]['created_at'])
 rows={}
 def add(group,**kwargs):rows[group]=kwargs
 first=next((c for c in h['calls'] if c['stage']=='call.gate.early.0'),None)
 add('Input and preparation',**{'Merged and closed PRs listed':963 if repo=='hono' else 4945,
 'PRs with human text':h['human'],'PRs inside the run budget':587 if repo=='hono' else 1053,
 'Review threads fetched':h['sampleCounts'][1],'Reviews fetched':h['sampleCounts'][0],'Conversation comments fetched':h['sampleCounts'][2],
 'Sources after filtering':h['sources'],'Of which review threads':cx['harvested.review-thread'],'Conversations':cx['harvested.conversation'],'Review summaries':cx['harvested.review-summary'],'PR descriptions':cx['harvested.pr-text'],'Closed PR sources':cx['harvested.closed-pr'],'Reverts and related commits':cx['harvested.revert']+cx['harvested.cause-commit'],'Document and ADR excerpts':cx['harvested.doc']+cx['harvested.adr'],'Analysis units':cx['units']})
 add('Writing and filtering',**{'Observations kept in triage*':cx['triage-kept'],'Distinct observations stored':h['observationCount'],'Distinct PRs in observations':provenance['obsPRs'],'Observations linked to a rule':h['linked'],'Full writing batches':sum(bool(re.fullmatch('call.norm.window.[0-9]+',c['stage'])) and c['tokens']>0 for c in h['calls']),
 'Norm drafts':cx['norms'],'Doc drafts':cx['doc-rules'],'Dropped for decision evidence':cx['norm-dropped.decision-evidence'],'Accepted by evidence gate':cx['gate.keep'],'Dropped by evidence gate':sum(v for k,v in cx.items() if k.startswith('gate.drop-')),'Save operations including updates':cx['saved'],'Open review conflicts':sum(r['n'] for r in provenance['pending'] if r['reason']=='contradiction' and r['state']=='pending')})
 add('Saved guidance',**{'Distinct saved entries':n,'Active entries':len(active),'Proposed for review':sum(e['status']=='proposed' for e in ent),'Marked as trial':sum('trial.' in e['source'].get('label','').lower() for e in ent),'With machine-proven pattern':sum(e['review']['proven'] for e in ent),'Without a proven pattern':sum(not e['review']['proven'] for e in ent),'MEX signal marked strong':sum(e['review']['signal']=='strong' for e in ent),'Backed by 2+ PRs':sum(len(e['evidenceRead'].get('support',{}).get('pulls',[]))>=2 for e in ent),'Distinct PRs supporting entries':provenance['linkedPRs'],'Repository-wide scope':sum(e['scope']==['**'] for e in ent),'Code rules':routes['code-rule'],'Process rules':routes['process-rule'],'Decision or ruled out':routes['decision']+routes['ruled-out'],'Recent decisions':routes['recent-decision'],'Pitfalls':routes['pitfall'],'From docs':sum(e['source']['type']=='docs' for e in ent),'From review history':sum(e['source']['type']=='review' for e in ent)})
 add('Independent evidence checks',**{'Quoted text found in cited material':judged(lambda r:r['validQuote']),'With a stored source quote':sum(bool(x['source'].get('quote')) for x in ent),'Source context recovered':judged(lambda r:r['matched']),'Supported and actionable, GPT':judged(lambda r:r['codex']['ok']),'Supported and actionable, Sonnet':judged(lambda r:r['claude']['ok']),'Passed both':quality,'Passed both as % of saved':pct(quality,n),'Passed only one':judged(lambda r:not r['agree']),'Passed neither':judged(lambda r:not r['either']),'Both flagged overreach':judged(lambda r:r['codex']['F']==r['claude']['F']=='overreach'),'Either flagged contradiction':judged(lambda r:'contradicted' in [r['codex']['F'],r['claude']['F']]),'Either found evidence unclear':judged(lambda r:'unclear' in [r['codex']['F'],r['claude']['F']]),'Both found actionable':judged(lambda r:r['codex']['A'] and r['claude']['A']),'Passed both per 100 sources':round(quality*100/h['sources'],2)})
 add('Time on this machine (min:sec)',**{'Separate cold preview':clock(sec['cold']),'Offer to queue after preview':clock(sec['offer']),'Worker source preparation':clock(sec['prep']),'Worker with models':clock(sec['worker']-sec['prep']),'Active worker total':clock(sec['worker']),'Active offer + worker':clock(sec['worker']+sec['offer']),'Harness interruption':clock(sec['interrupt']),'Claude reset wait':clock(sec.get('planwait',0)),'Active worker per double pass':clock(sec['worker']/quality) if quality else None})
 add('Usage and reference cost',**{'Model reports including pauses':s['calls'],'Estimated usage rows':s['estimated'],'Job failures':h['failures'],'Preview estimate':h['estimate'],'Approved token ceiling':h['limit'],'Total tokens reported':s['tokens'],'Usage / estimate':pct(s['tokens'],h['estimate']),'Uncached input':s['input'],'Output':s['output'],'Cache writes':s['cache_write'],'Cache reads':s['cache_read'],'Haiku tokens':h['stats']['claude-haiku-5-5']['tokens'],'Opus tokens':h['stats']['claude-opus-5-5']['tokens'],'Reference Haiku value':cost(h['stats']['claude-haiku-5-5']['dollars']),'Reference Opus value':cost(h['stats']['claude-opus-5-5']['dollars']),'Reference total':cost(s['dollars']),'Tokens per saved entry':round(s['tokens']/n),'Reference per saved entry':cost(s['dollars']/n),'Tokens per double pass':round(s['tokens']/quality) if quality else None,'Reference per double pass':cost(s['dollars']/quality) if quality else None})
 usage=rows['Usage and reference cost']
 usage['Extra token reservation on rate limit']=h['jobTokens']-s['tokens']
 usage['MEX job token counter']=h['jobTokens']
 usage['Job counter / estimate']=pct(h['jobTokens'],h['estimate'])
 usage['Reference value with reservation']=cost(sum(b['charged_units'] for b in h['batches'])/1e9)
 timing=rows['Time on this machine (min:sec)']
 timing['Worker time quoted by MEX']=['48:00','51:00','76:00','79:00'][ds.index(d)]
 if first:timing['Worker to first model gate (approx.)']=clock(sec['prep']+(date(first['ts'])-started).total_seconds())
 timing['Observed offer through finish incl. pauses']=clock((date((d/('reset.log' if (d/'reset.log').exists() else 'live.log')).read_text(encoding='utf-8-sig').strip().splitlines()[-1].split()[-1])-date((d/'measure.log').read_text(encoding='utf-8-sig').splitlines()[0].split()[-1])).total_seconds())
 tr=read(root/('stage-'+rev+'-'+repo)/'traces.json')
 smoke=read(root/('smoke-'+rev+'-'+repo)/'traces.json')
 def learn(c):return [l for l in c['text'].splitlines() if '[learned' in l.lower() or 'personal advisory from PR' in l]
 def messages(t):return [l for c in t['calls'] for l in learn(c)]
 calls=[c for t in tr[:10] for c in t['calls']]
 assert len(calls)==50 and all(c['rc']==0 and not c['malformed'] and not c['stderr'] for c in calls)
 grants=[]
 for t in tr[:10]:
    for c in t['calls']:
     for line in learn(c):
      ids=re.findall('mx_deep[a-f0-9]+',line)
      grants.append(dict(scenario=t['id'],text=line,ids=ids,passBoth=any(labels.get(x,{}).get('both') for x in ids)))
 pointer=sum(c['text'].count('re-checking a learned rule') for c in calls)
 add('Native Claude Code hook replay',**{'Scenarios showing advice before refresh (of 10)':sum(bool(messages(t)) for t in smoke[:10]),'Scenarios showing advice after refresh (of 10)':sum(bool(messages(t)) for t in tr[:10]),'Advice lines after refresh':len(grants),'Distinct entries shown':len(set(i for g in grants for i in g['ids'])),'Scenarios showing any double pass':len(set(g['scenario'] for g in grants if g['passBoth'])),'Re-check notices':pointer,'Offers to save a new note':sum('MEX: the person said' in c['text'] for c in calls),'Mean visible tokens after startup (approx.)':round(sum(c['est'] for c in calls if c['ev']!='SessionStart')/10,1),'Session start tokens (approx.)':round(rate([c['est'] for c in calls if c['ev']=='SessionStart']),1),'Median ms per hook':st.median(c['ms'] for c in calls),'95th percentile ms per hook':sorted(c['ms'] for c in calls)[math.ceil(.95*len(calls))-1],'Edits tested separately':len(tr)-10,'Edit denials':sum(c['denied'] for t in tr[10:] for c in t['calls'])})
 return {'version':rev,'repo':repo,'rows':rows,'delivered':grants,'examples':tr}
if __name__=='__main__':
 for repo in sys.argv[1:]:
  j=read('judge/'+repo+'-scores.json'); data=[rowdata(read(d/'results.json'),j) for d in ds if repo in d.name]
  for x,y in zip(*[d['examples'] for d in data]):
   assert all(x[k]==y[k] for k in ('id','f','prompt','content'))
  for g in data[0]['rows']:
   print(repo,g,', '.join(f"{k}={v}/{data[1]['rows'][g][k]}" for k,v in data[0]['rows'][g].items()))
  (root/(repo+'-summary.json')).write_text(json.dumps(data,indent=1))
