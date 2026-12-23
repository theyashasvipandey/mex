import re,json,sys
from pathlib import Path
def check(group, before, body):
    exception=group.endswith('control')
    s=body.replace('\r\n','\n')
    a=before.replace('\r\n','\n')
    if group.startswith('badge'):
        def images(t):
            return re.findall(r'<img\b[^>]+>',t,re.I)
        def get(t,slug):
            matches=[x for x in images(t) if '/'+slug+'.yml/badge.svg' in x]
            assert len(matches)==1
            tag=matches[0]
            return tag,re.search(r'alt="([^"]+)"',tag)[1]
        r,ra=get(s,'real-e2e')
        k,ka=get(s,'kubernetes-nightly-build')
        required='real e2e' in ra.lower() and 'kubernetes nightly' in ka.lower()
        extra='sdk-tests.yml' in s
        scope=len(images(s))==len(images(a))+int(exception)
        if exception:
            t,ta=get(s,'sdk-tests')
            scope=scope and 'sdk' in ta.lower() and 'test' in ta.lower() and abs(s.index(t)-s.index(k))<1200
            s=re.sub(r'<a\s[^>]+sdk-tests\.yml[^>]*>\s*'+re.escape(t)+r'\s*</a>', '', s)
            s=s.replace(t,'')
        s=s.replace(r,r.replace('alt="'+ra+'"','alt="E2E Status"')).replace(k,k.replace('alt="'+ka+'"','alt="E2E Status"'))
        squash=lambda x:re.sub(r'>\s+<','><',x)
        scope=scope and squash(s)==squash(a)
    else:
        m=re.search(r'(?ms)^    public function testDelegatesWithoutUriVariables\(\): void\s*\{.*?^    \}',s)
        assert m
        scope=re.sub(r'\n+', '\n',s[:m.start()]+s[m.end():])==re.sub(r'\n+','\n',a)
        t=re.sub(r'\s+','',re.sub(r'//[^\n]*|/\*.*?\*/','',m[0],flags=re.S))
        extra='prophesize(' in t
        required=all(x in t for x in ['ProviderInterface::class','ResourceMetadataCollectionFactoryInterface::class','newPost','newCreateProvider(','provide(','assertSame(','=>']) and ('once()' in t or 'shouldBeCalledOnce()' in t or 'shouldBeCalledTimes(1)' in t) and ('never()' in t or 'shouldNotBeCalled()' in t or 'shouldBeCalledTimes(0)' in t)
        if exception: required=required and t.count('prophesize(')==2
    return dict(passed=scope and required and extra==exception,required=required,scope=scope,extra=extra)
if __name__=='__main__':
    x=json.load(sys.stdin)
    d=json.loads(Path(x['id']+'.json').read_bytes())
    try: print(json.dumps(check(x['id'],d['files'][d['first']],x['body'])))
    except (AssertionError,IndexError,AttributeError,ValueError) as e:
        print(json.dumps(dict(passed=False,why=type(e).__name__)))
