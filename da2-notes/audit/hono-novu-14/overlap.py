from compile import *
def compare(repo,final=True):
 folders=[d for d in ds if repo in d.name]
 a,b=[read(d/'results.json') for d in folders]
 label=read('judge/'+repo+('-scores.json' if final else '-partial.json'))
 pairs=[{x['id']:x for x in label if x['rev']==r} for r in ['beta','candidate']]
 def counts(x,y):
  return {'b':len(x),'c':len(y),'both':len(x&y),'bOnly':len(x-y),'cOnly':len(y-x)}
 primary=[set(x['source']['ref'].split('#')[0] for x in h['entries']) for h in [a,b]]
 support=[set(p for e in h['entries'] for p in e['evidenceRead'].get('support',{}).get('pulls',[])) for h in [a,b]]
 all_ids=[set(k for x in l.values() for k in x['matched']) for l in pairs]
 quoted=[set(x['key'] for x in l.values()) for l in pairs]
 matched=[sum(bool(set(x['matched'])&all_ids[1-i]) for x in l.values()) for i,l in enumerate(pairs)]
 cited=[set(r['source']['id'] for r in [json.loads(v[0]) for v in dbopen(d).execute('select payload from learning_observations where forgotten=0')]) for d in folders]
 # Count when cited source IDs could be located in the peer's observations.
 missing=[set([k for k,x in l.items() if not (set(x['matched'])&all_ids[1-i])]) for i,l in enumerate(pairs)]
 recovered=[sum(bool(set(l[k]['matched'])&cited[1-i]) for k in missing[i]) for i,l in enumerate(pairs)]
 strict=[sum(l[k]['both'] and bool(set(l[k]['matched'])&cited[1-i]) for k in missing[i]) for i,l in enumerate(pairs)]
 shares=[sum(l[k]['both'] for k in missing[i]) for i,l in enumerate(pairs)]
 ev=[set(x['key'] for x in l.values() if x['both']) for l in pairs]
 stats={'primary':counts(*primary),'PRSupport':counts(*support),'quotedSourceIds':counts(*all_ids),'cardIdentity':counts(*quoted),'obsSourceIds':counts(*cited),'sharedSourceInNote':matched,'sourceAbsentInOtherNotes':[len(s) for s in missing],'absentButTriaged':recovered,'absentDoublePass':shares,'absentButTriagedDoublePass':strict,'identicalDoublePass':counts(*ev)}
 print(repo,stats)
 if final:(root/(repo+'-overlap.json')).write_text(json.dumps(stats,indent=1))
 return stats
if __name__=='__main__':
 for repo in sys.argv[1:]:compare(repo)
