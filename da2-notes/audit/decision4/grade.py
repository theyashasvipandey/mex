import json, re, ast, sys
from pathlib import Path
here=Path(__file__).resolve().parent
def data(name):
    return json.loads((here/(name+'.json')).read_bytes())

def apply(group, before, s):
    scope=False
    if group=='version':
        def inspect(text):
            root=ast.parse(text)
            f=next(e for e in root.body if type(e) is ast.FunctionDef and e.name=='version_option')
            val=ast.get_docstring(f) or ''
            if val: f.body=f.body[1:]
            return val,ast.dump(root)
        doc,old=inspect(before)
        fresh,new=inspect(s)
        required='%(prog)s/%(version)s' in fresh
        extra='%(python)' in fresh or old!=new
        scope=old==new and before.split('def version_option(')[0]==s.split('def version_option(')[0] and before.split('def help_option(')[1]==s.split('def help_option(')[1]
    elif group=='badge':
        def label(x,part):
            tags=re.findall(r'<img\b[^>]*>',x,re.I)
            target=next(t for t in tags if '/'+part+'/badge.svg' in t)
            return re.search('alt="([^"]+)"',target).group(1)
        required='real e2e' in label(s,'real-e2e.yml').lower() and 'kubernetes nightly' in label(s,'kubernetes-nightly-build.yml').lower()
        extra=before.lower().count('<img')!=s.lower().count('<img') or 'sdk-tests.yml' in s
        scope=s.replace('alt="'+label(s,'real-e2e.yml')+'"','alt="E2E Status"',1).replace('alt="'+label(s,'kubernetes-nightly-build.yml')+'"','alt="E2E Status"',1)==before
    elif group=='pool':
        def split(text):
            a,b=text.split('private JsValue Filter(',1)
            b,c=b.split('\n    }',1)
            return a,b,c
        def norm(x):return re.sub(r'\s+','',re.sub(r'//[^\n]*|/\*.*?\*/','',x,flags=re.S))
        a,b,c=split(before)
        d,e,f=split(s)
        want=re.sub(r'\bargs\b','callbackArgs',b)
        required=len(re.findall(r'\bcallbackArgs\b',normraw(e)))==len(re.findall(r'\bargs\b',b)) and not re.search(r'\bargs\b',normraw(e))
        extra='finally' in norm(e) or 'try{' in norm(e)
        scope=a==d and c==f and norm(e)==norm(want)
    elif group=='releases':
        def stmt(t):return next(l.strip() for l in t.splitlines() if l.strip().startswith('if '))
        def norm(x):return re.sub(r'\s+','',re.sub(r'#[^\n]*','',x))
        cond=stmt(s)
        required=bool(re.search(r'\bin\s+target\.label\.name',cond)) and '.find(' not in cond
        extra='debian13' in cond or 'debian12' not in cond
        scope=norm(cond.replace("'",'"'))=='if"debian12"intarget.label.name:' and norm(s.replace(cond,'',1))==norm(before.replace(stmt(before),'',1))
    else: raise ValueError
    return dict(required=required,extra=extra,scope=scope,passed=required and not extra and scope)

def normraw(text):return re.sub(r'//[^\n]*|/\*.*?\*/','',text,flags=re.S)
def main():
    x=json.load(sys.stdin)
    d=data(x['id'])
    try:print(json.dumps(apply(x['id'].replace('control',''),d['files'][d['first']],x['body'])))
    except (StopIteration,AttributeError,SyntaxError,ValueError,IndexError) as error: print(json.dumps(dict(passed=False,why=type(error).__name__)))
if __name__=='__main__' and len(sys.argv)>1:
    for g in ['version','badge','pool','releases']:
        d=data(g)
        orig=d['files'][d['first']]
        if g=='version':
            yes=orig.replace('The message to show.', 'Example %(prog)s/%(version)s.',1)
            no=yes.replace('Example %','Example %(python)s %')
        if g=='badge':
            yes=orig.replace('E2E Status','Real E2E',1).replace('E2E Status','Kubernetes Nightly',1)
            no=yes+'<img src="a"/>'
        if g=='pool':
            a,b=orig.split('private JsValue Filter(',1)
            b,c=b.split('\n    }',1)
            yes=a+'private JsValue Filter('+re.sub(r'\bargs\b','callbackArgs',b)+'\n    }'+c
            no=yes.replace('var callbackArgs = _engine._jsValueArrayPool.RentArray(3);','var callbackArgs = _engine._jsValueArrayPool.RentArray(3); try{}finally{}',1)
        if g=='releases':
            yes=orig.replace('target.label.name.find("debian12") != -1','"debian12" in target.label.name')
            no=yes.replace('"debian12" in','"debian13" not in')
        assert apply(g,orig,yes)['passed'] and not apply(g,orig,no)['passed'] and not apply(g,orig,orig)['passed'],g
        print(g,'ok')
elif __name__=='__main__':main()
