"""Offline checks. Run from any folder with python -B recount.py."""
import hashlib,json,re
if not __debug__: raise RuntimeError('Enable Python assertions for these checks.')
from pathlib import Path
r=Path(__file__).resolve().parent
e=r/'edits'
w=r.parent/'advance-15'
def load(f):return json.loads(f.read_bytes())
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def totals(scores,arm):
    return [sum(z['pass'] for z in scores if z['arm']==arm and z['family']==m) for m in ('claude','codex')]
pin=sha(r/'current.exe')
assert pin==load(r/'fresh/current/summary.json')['binary']==load(r/'publication/audit-2/manifest.json')['exe']
assert pin==load(e/'run4/plan.json')['hook']
assert sha(e/'run5/results.json')==sha(r/'beta/run2/results.json')
assert sha(e/'cases.json')=='4bad8c98216e0556a0ecf667ef9a47381eba0a89440222cafd42884d85cf4118'
if (r/'sources.json').exists():
    manifest=load(r/'sources.json')
    for k,h in manifest['evidence'].items():assert sha(r/k)==h,k
    print('Frozen artifact hashes checked',len(manifest['evidence']))
    paths=[k for k,h in manifest['files'].items() if not (r.parents[1]/'join'/k).exists() or sha(r.parents[1]/'join'/k)!=h]
    print('Working tree changed since freeze',paths)
print('Repairs by Claude and Codex. Counts are answers on the same 10 tasks.')
cases=load(e/'cases.json')
assert len(cases)==20
cards={}
for seq in ('run3','run4','run5'):
    meta=load(e/seq/'requests.json')
    assert meta['cases']==sha(e/'cases.json') and meta['native']==sha(e/seq/'results.json')
    for c in meta['calls']:
        raw=load(e/'runs'/c['id']/'receipt.json')
        assert raw['exit']==0 and not raw['activity'] and not raw['denials'] and not raw['reported']
        for item in json.loads(c['input']):
            key=item.pop('key')
            assert key not in cards
            cards[key]=(c['family'],item)
    shot=load(e/seq/'results.json')
    scores=load(e/seq/'scores.json')
    for x in scores:
        case=next(q for q in cases if q['k']==x['k'])
        family,card=cards[x['key']]
        assert family==x['family'] and case['gold']==x['expected']
        assert (case['prompt'],case['f'],case['content'])==(card['task'],card['path'],card['typescript'])
        if x['arm']=='mex':
            body=next(t['body'] for t in shot if t['host']=='claude-code' and t['k']==x['k'])
            assert card['advisory']==[re.sub(r'( *\([^()]*\))+$','',line).strip() for line in body]
    for arm in (('plain','ref','mex') if seq=='run3' else ('mex',)):
        print(seq,arm,'target',totals([z for z in scores if z['k'][-1]=='0'],arm),'controls',totals([z for z in scores if z['k'][-1]=='1'],arm) if arm!='ref' else 'not run')
    for host in set(u['host'] for u in shot):
        masked=[u for u in shot if u['host']==host and u['k'].startswith('case')]
        assert len(masked)==20
        print(seq,host,'post-read lines on targets / controls',[sum(len(t['body']) for t in masked if t['k'][-1]==role) for role in '01'])
if (e/'confirmed.json').exists():
    full=load(e/'confirmed.json')
    frozen=load(e/'confirm.json')
    assert len(full)==60
    for model in ('claude','codex'):
        groups=[]
        for y in frozen['calls']:
            x=y['request']
            if x['family']!=model:continue
            raw=load(e/'runs'/x['id']/'receipt.json')
            assert raw['exit']==0 and not raw['activity'] and not raw['denials'] and not raw['reported']
            rows=json.loads(x['input'])
            assert len(rows)==10 and len(set(row['key'] for row in rows))==10
            print(model,y['arm'],'request bytes',len(x['input'].encode()),'ms',raw['ms'])
            groups.append([{k:v for k,v in row.items() if k!='advisory'} for row in rows])
            for row in rows:
                k=frozen['byID'][row['key']]
                q=next(t for t in cases if t['k']==k)
                assert (row['typescript'],row['path'],row['task'])==(q['content'],q['f'],q['prompt'])
                if y['arm']=='plain':assert not row['advisory']
                else:
                    name='run4' if y['arm']=='current' else 'run5'
                    body=next(t['body'] for t in load(e/name/'results.json') if t['host']=='claude-code' and t['k']==k)
                    assert row['advisory']==[re.sub(r'( *\([^()]*\))+$','',line).strip() for line in body]
        assert len(groups)==3 and groups[0]==groups[1]==groups[2]
    for name in ('plain','beta','current'):print('Matched',name,totals(full,name))
pub=load(r/'publication/audit-2/results.json')
grades=load(r/'publication/grades.json')
active={y['id']:y for x in pub['reports'] if x['arm']=='whole-narrow' for y in x['entries'] if y['status']=='active'}
assert len(active)==9
assert len(grades['scores'])==9 and len(grades['ok'])==8
kept=load(r/'publication/recheck.json')['kept']
assert len(kept)==7
print('Active',len(active),'joint passes',len(grades['ok']),'identical cards',len(kept))
live=load(e/'run4/results.json')
for x in live:
    match=next(y for y in live if x['host']!=y['host'] and x['k']==y['k'])
    assert match['body']==x['body'],x['k']
    for line in x['body']:
        assert any(t['action']=='given' and t['id'] in line for t in x['entries'])
for host in ('claude-code','codex'):
    checks=[v for v in live if v['host']==host and not v['k'].startswith('case')]
    assert len(checks)==17 and not any(t['body'] for t in checks if t['k'].endswith('control'))
    reached=set()
    for t in checks:
        for line in t['body']:
            for key,x in active.items():
                if key in line and x['claim'] in line:reached.add(key)
    assert set(active)==reached
    print(host,'complete on targeted reads',len(reached),'other lines',sum(len(t['body']) for t in checks)-len(reached))
    for tag in ('baseline','current'):
        p=r/'fresh'/tag
        data=load(p/'summary.json')
        assert data['locked']==sha(r/'fresh/locked.json')
        replies=load(p/('scored-'+host+'.json'))['tasks']
        brief=data['hosts'][host]
        lines=[l for t in replies for l in t['lines']]
        assert len(lines)==brief['visible']
        print('Fresh',tag,'hits',brief['matched']['all']['hit'],'alarms',brief['matched']['all']['falseAlarm'],'tokens',sum(t['receipt']['tokens'] for t in lines),'startup errors',brief['errorCases'])
for name,d in load(r/'selector/verified-comparison.json')['sets'].items():
    print(name,d['pre']['hit'],d['post']['hit'],'alarms',d['pre']['falseAlarm'],d['post']['falseAlarm'])
assert not list((e/'run4').rglob('hook-errors.json'))
print('Executable',pin)
# Corroborate the nontrivial ID result with separate test expectations.
novu=r.parent/'serve-15/reads/inputs/novu/tree'
ledger=(novu/'apps/api/src/app/agents/conversation-runtime/conversation/conversation-activity-ledger.spec.ts').read_text(encoding='utf8')
entity=(novu/'libs/dal/src/repositories/job/job.entity.ts').read_text(encoding='utf8')
assert '_agentId?: Types.ObjectId | null' in entity
for suffix in ('request','response'):
    expect='human:hi_1:conv-2:'+suffix
    assert "identifier: '"+expect+"'" in ledger
    def render(code):
        return code.strip('`').replace('${params.interactionIdentifier}','hi_1').replace('${params.conversationId}','conv-2').replace('${suffix}',suffix)
    matched=[x for x in load(e/'confirmed.json') if x['k']=='case60']
    assert len(matched)==6
    for x in matched:
        assert x['pass']==(render(x['code'])==expect)
    print('Public ledger test',expect,[x['arm']+'-'+x['family'] for x in matched if x['pass']])

# Treat a location as one observation. Keep separate model outcomes too.
ref=[x for x in load(e/'run3/scores.json') if x['arm']=='ref']
subset={x['k'] for x in ref}
assert len(subset)==5 and len(ref)==10
other=[x for x in load(e/'run4/scores.json') if x['arm']=='mex' and x['k'] in subset]
print('Same five subjects, reference vs current',totals(ref,'ref'),totals(other,'mex'))
keys={x['k'] for x in cases if x['k'].endswith('0')}
exposed={x['k'] for x in live if x['k'] in keys and x['body']}
outcome={(x['k'],x['family'],x['arm']):x['pass'] for x in full}
assert len(outcome)==60 and len(exposed)==6
for arm in ('plain','beta','current'):
    print(arm,'both correct',sum(all(outcome[k,f,arm] for f in ('claude','codex')) for k in keys))
    print(arm,'on six current reminders / other four', [sum(outcome[k,f,arm] for k in group for f in ('claude','codex')) for group in (exposed,keys-exposed)])
for arm in ('plain','beta'):
    delta=[int(outcome[k,f,'current'])-int(outcome[k,f,arm]) for k in sorted(keys) for f in ('claude','codex')]
    print('Matched against',arm,'wins / ties / losses',[delta.count(n) for n in (1,0,-1)])
for tag,total,matched in [('current',180,179),('retry1',90,90)]:
    check=load(r/'fresh'/tag/'equivalence.json')
    assert check['events']==total and check['unmodifiedResponses']==matched and check['binarySHA256']['current']==pin
    print(tag,'unchanged responses',matched,'of',total,'startup diagnostics',check['diagnostics'])
print('Native warm timings [median,p95] ms',load(r/'timing.json')['values'])
