"""Run with python -B recount.py. Offline. No credentials or model required."""
from pathlib import Path
from hashlib import sha256
import json
w=Path(__file__).resolve().parent
r=w/'study'
def load(p):return json.loads(p.read_bytes())
def digest(p):return sha256(p.read_bytes()).hexdigest()
def key(m):return '-'.join(str(m[x]) for x in ('repo','w','arm','index'))
def receipt(c):
    x=load(r/'runs'/c['id']/'receipt.json')
    assert x['id']==c['id'] and x['family']==c['family']
    assert not (x['activity'] or x['denials'] or x['exit'] or x['reported'])
    return x

manifest=w/'sources.json'
if manifest.exists():
    m=load(manifest)
    for name,h in m['evidence'].items():assert digest(w/name)==h,name
    changes=[name for name,h in m['files'].items() if not (w.parents[1]/'join'/name).is_file() or digest(w.parents[1]/'join'/name)!=h]
    print('Evidence hashes OK. Product paths changed since snapshot:',changes)
S=load(r/'more-scores.json')
def good(v):return all(v[y][q] for y in ['claude','codex'] for q in ['s','a','d'])
def prset(c):return {(v['repo'],p) for v in c for p in v['ids']}
def cases(arm,which):return [v for v in S.values() if v['arm']==arm and v['w'] in which]
def filtergood(vs):return [v for v in vs if good(v)]

# Verify the two independent scores for every card, including reused responses.
checked=set()
for plan in ('panel','more-panel'):
    p=load(r/(plan+'.json')); seen=set()
    for c in p['calls']:
        rows=json.loads(receipt(c)['response'])
        assert {v['key'] for v in rows}=={v['key'] for v in json.loads(c['input'])}
        for v in rows:
            i=v['key'];assert i not in seen;seen.add(i)
            m=p['mapping'][i];k=key(m)
            assert m['family']==c['family'] and m['ids']==S[k]['ids']
            assert S[k][m['family']]==v and (k,m['family']) not in checked
            checked.add((k,m['family']))
    assert seen==p['mapping'].keys()
    for k,m in p.get('inherited',{}).items():
        for family in ('claude','codex'):
            source=m['source']
            assert (source,family) in checked and (k,family) not in checked
            assert S[k]['ids']==S[source]['ids'] and S[k][family]==S[source][family]
            checked.add((k,family))
assert len(checked)==2*len(S)==300
print('200 direct votes and 100 identical carried votes verified')
sets=load(r/'extension.json')['sets']
assert len(sets)==6
prs=[(y['repo'],v['point']['id']) for y in sets for v in y['ps']]
assert len(set(prs))==len(prs)==132
assert sum(len(v['texts']) for y in sets for v in y['ps'])==312
for arm,meta in load(r/'verified.json').items():
    usages=[receipt(c)['usage'] for y in sets for c in y['calls'] if c['arm']==arm]
    assert len(usages)==meta['requests']==6
    tokens=sum(u.get(k,0) for u in usages for k in ('input_tokens','output_tokens','cache_read_input_tokens','cache_creation_input_tokens'))
    assert tokens==meta['tokens']
    print(arm,'writer tokens',tokens)
batches=([0,1],[2],[0,1,2])
def report(arm,t):
    g=filtergood(t)
    print(arm,len(g),'/',len(t),'distinct PRs',len(prset(g)))
    return len(g),len(t)
for arm,expected in [('mex',(15,31)),('ref',(16,40)),('narrow',(17,24)),('whole-mex',(15,31)),('whole-narrow',(17,24))]:
    for tab in batches:
        count=report(arm+str(tab),cases(arm,tab))
    assert count==expected
J=load(w/'publication/paired.json')['data']
assert set(J)=={k for k,v in S.items() if v['arm'].startswith('whole-')}
assert all(S[k]['ids']==v['prs'] for k,v in J.items())
for arm,expected in [('whole-mex',[(13,27),(7,19)]),('whole-narrow',[(13,19),(8,10)])]:
    for stage,counts in zip(('empty','withPrior'),expected):
        for tab in batches:
            count=report(stage+' '+arm+str(tab),[S[k] for k,v in J.items() if v['arm']==arm and v['w'] in tab and v[stage]=='active'])
        assert count==counts
exe=digest(w/'verified.exe')
K=load(w/'precision/precise3.comparison.json')
X=load(w/'transfer/verified/follow-up.json')
assert exe==K['after']==X['binary']
for host,d in K['result'].items():
    assert not d['added'] and all(not v['votes']['either'] for v in d['removed'])
    print(host,d['both'],'useful, unrelated',d['unrelated']+len(d['removed']),'->',d['unrelated'],'paired exposures',d['before']['falseAlarm'],'->',d['after']['falseAlarm'])
    print('Further tasks:',X['hosts'][host]['total']['pairs']['all'])

# Reuse the opening-only result when that is all the accepted text.
# For every longer thread, require the rerun with all originally selected IDs.
for repo,opening in load(w/'regions/all-reviews.json').items():
    src=load(w.parent/'preserve-15/measure'/('inputs-'+repo)/'prepared.json')['candidates']
    inputs={x['id']:x for x in src if x['kind']=='review-thread' and x.get('code')}
    assert len(opening)==len(inputs)==len({x['id'] for x in opening})
    retried={x['id']:x for x in load(w/'regions/with-replies.json')[repo]}
    assert set(retried)=={i for i,x in inputs.items() if len(x['lines'])>1}
    pinned={x['id']:x for x in load(w/'regions/checked.json')[repo]}
    old=new=before=after=0
    for first in opening:
        i=first['id'];x=retried.get(i,first);y=inputs[i]
        assert x['group'][0]['threads'][0]['comments']==[v['id'] for v in y['lines']]
        assert x['code']==first['code']
        a=y['code'];b=x['code']
        old+=int('after' in a);new+=int('after' in b)
        before+=int(y['weights']['actedOn']);after+=int(x['acted'])
        if a!=b:
            assert 'after' not in a and 'after' in b and b==pinned[i]['code']
            assert b['anchor']==a['anchor'] and b['before']==a['before']
            assert x['acted']==pinned[i]['acted']
        else:assert x['acted']==y['weights']['actedOn'],(repo,x['id'])
    print(repo,len(inputs),'with code,',len(retried),'multi-comment, merged match',old,'->',new,'changed',before,'->',after)
bridge=load(w/'bridge/audit.json')
for host,count in bridge['count'].items():
    assert count['targets']==count['complete']==10
    assert count['controls']==5 and count['controlsWithDecision']==count['controlsWithOtherPrior']==count['extraDecisions']==0
    assert {v['target'] for v in bridge['answers'] if v['host']==host and not v['control']}=={v['entry'] for v in J.values() if v['arm']=='whole-narrow' and v['withPrior']=='active'}
    print(host,'complete and controls',count)
