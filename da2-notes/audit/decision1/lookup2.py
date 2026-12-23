"""A second, exploratory locator pass. Keep the initial miss and all decisions visible."""
import re, json, copy
from lookup import HERE, digest, fetch, PIN
report=json.loads((HERE/'lookup.json').read_bytes())
assert report['pin']==PIN
docs=fetch([r['readme'] for r in report['rows']])
target=re.compile(r'\bthis (?:project|library|package|module|instrumentation) (?:is (?:being )?|has (?:been )?)(?:migrated|moved|moving|migrating|relocated|transferred)(?: as \x60\x60[A-Za-z0-9._-]+\x60\x60)? to\b',re.I)
def candidates(text):
    lines=text.splitlines()
    out=[]
    for i,s in enumerate(lines[:40]):
        if not re.fullmatch(r'\.\. (?:note|warning|important)::\s*',s,re.I):continue
        j=i+1
        while j<len(lines) and (not lines[j].strip() or lines[j][:1].isspace()):j+=1
        while j>i+1 and not lines[j-1].strip():j-=1
        raw='\n'.join(lines[i:j])
        t=' '.join(raw.split())
        if not target.search(t):continue
        if re.search(r'\b(?:if|unless|except|not|cancelled|canceled|reverted|no longer|only|instead|proposed|previously)\b',t,re.I):continue
        destinations=set(re.findall(r'https://github\.com/([A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+)(?=[/>\s])',t))
        if len(destinations)!=1:continue
        out.append(dict(start=i+1,end=j,bodySha=digest(raw.encode()),destination=next(iter(destinations))))
    return out
def choose(first,other,event):
    # Reference contract on synthetic flags. No live verifier or publishing authority.
    if not first:return 'empty'
    if not event.get('permitted') or not event.get('authorizedAtRead'):return 'unavailable'
    if not event.get('current') or not event.get('localVerified'):return 'unverified'
    if event.get('revoked') or event.get('deleted') or event.get('rejected'):return 'suppressed'
    if event.get('conflict') or event.get('ambiguous') or not event.get('supported'):return 'uncertain'
    if event.get('alreadyVisible'):return 'redundant'
    if event.get('owner')!=first['manifest']:return 'outside'
    if not event.get('successful') or event.get('batchMutation') or not event.get('nextTurn'):return 'late'
    if event.get('doc')!=first['fileSha'] or event.get('project')!=first['manifestSha']:return 'changed'
    if len(first['hits'])!=1:return 'uncertain'
    return 'locator'
def main():
    rows=[]
    for r in report['rows']:
        b=docs[r['readme']]
        assert digest(b)==r['fileSha']
        hits=candidates(b.decode())
        if hits or r['hints']:
            rows.append({**r,'baseline':len(r['hits']),'hits':hits})
    first=next(r for r in rows if r['readme']=='util/opentelemetry-util-genai/README.rst')
    other=next(r for r in rows if r!=first and r['hits'])
    assert len(first['hits'])==1
    ok=dict(owner=first['manifest'],doc=first['fileSha'],project=first['manifestSha'],permitted=True,authorizedAtRead=True,supported=True,current=True,localVerified=True,successful=True,nextTurn=True)
    tests=[('ok',{},'locator')]
    for reason,changes in {
        'unavailable':{'permitted':False,'authorizedAtRead':False},
        'suppressed':{'deleted':True,'revoked':True,'rejected':True},
        'unverified':{'current':False,'localVerified':False},
        'changed':{'doc':'revised','project':'relinked'},
        'redundant':{'alreadyVisible':True},
        'uncertain':{'conflict':True,'ambiguous':True,'supported':False},
        'outside':{'owner':'util/opentelemetry-util-http/pyproject.toml'},
        'late':{'batchMutation':True,'successful':False,'nextTurn':False}
    }.items():
        for k,v in changes.items():tests.append((k,{k:v},reason))
    checked={}
    for name,delta,expected in tests:
        outcome=choose(first,other,dict(ok,**delta))
        assert outcome==expected
        checked[name]=outcome
    assert choose(None,other,ok)=='empty'
    assert choose(dict(first,hits=first['hits']*2),other,ok)=='uncertain'
    notice='\n'.join(docs[first['readme']].decode().splitlines()[3:8])
    negatives={
        'user setup':notice.replace('This package','This configuration'),
        'proposal':notice.replace('is being migrated','may be migrated'),
        'negated':notice.replace('is being migrated','is not being migrated'),
        'example only':'    '+notice.replace('\n','\n    '),
        'exception':notice+' Except with a legacy contract.',
        'missing link':notice.replace('github.com','example.com'),
        'multiple destinations':notice+' See https://github.com/example/project/ too.',
        'wrong host':notice.replace('github.com','github.com.example'),
        'code quote':notice.replace('.. note::','.. code::'),
        'reversal':notice+' The move was cancelled.'
    }
    for k,t in negatives.items():assert not candidates(t),k
    # Deliberately show the limit of a local admonition scan.
    counter=notice+'\n\nCorrection. Development has resumed here.'
    assert candidates(counter)
    output=dict(matches=sum(bool(r['hits']) for r in rows),rows=rows,gate=checked,
        empty_and_duplicate=True,negative_text_checks=list(negatives),
        known_counterexample='A later correction outside the note is invisible to this scanner.')
    f=HERE/'lookup2.json'
    if f.exists():assert json.loads(f.read_bytes())==output
    else:
        with f.open('x',encoding='utf-8') as h:json.dump(output,h,indent=2)
    print(output['matches'],len(tests)+2,'gate fixtures',len(negatives),'negative texts')
    for r in rows:print(r['readme'].split('/')[1],r['baseline'],len(r['hits']))
if __name__=='__main__':main()
