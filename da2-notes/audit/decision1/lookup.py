"""Descriptive discovery probe on a public development pin, no MEX or network calls."""
from pathlib import Path, PurePosixPath
import hashlib, io, json, os, re, subprocess, tomllib
HERE=Path(__file__).resolve().parent
REPO=HERE.parents[1]/'dev'/'repos'/'otel-python-contrib'
PIN=json.loads((HERE/'otel/genai.json').read_bytes())['pin']
def git(*args,stdin=None):
    return subprocess.check_output(['git','-C',str(REPO),*args],input=stdin,env=dict(os.environ,GIT_TERMINAL_PROMPT='0',GIT_NO_LAZY_FETCH='1'))
def digest(raw):
    return hashlib.sha256(raw).hexdigest()
tree={}
for entry in git('ls-tree','-rz',PIN).split(b'\0'):
    if not entry: continue
    meta,rel=entry.split(b'\t',1)
    mode,typ,obj=meta.decode().split()
    if typ=='blob' and mode in ('100644','100755'):
        tree[rel.decode()]=obj
def fetch(files):
    if not files: return {}
    stream=io.BytesIO(git('cat-file','--batch',stdin=(''.join(tree[f]+'\n' for f in files)).encode()))
    out={}
    for f in files:
        obj,typ,length=stream.readline().split()
        assert obj.decode()==tree[f] and typ==b'blob'
        data=stream.read(int(length))
        assert hashlib.sha1(b'blob '+length+b'\0'+data).hexdigest()==obj.decode()
        assert stream.read(1)==b'\n'
        out[f]=data
    assert stream.read()==b''
    return out
def scan(text):
    lines=text.splitlines()
    # Only top-of-document RST admonitions with a concrete subject, move, and repository destination.
    slots=[]
    for i,s in enumerate(lines[:40]):
        if not re.fullmatch(r'\.\. (?:note|warning|important)::\s*',s,re.I):continue
        j=i+1
        while j<len(lines) and (not lines[j].strip() or lines[j][:1].isspace()):j+=1
        while j>i+1 and not lines[j-1].strip():j-=1
        raw='\n'.join(lines[i:j])
        t=' '.join(raw.split())
        if not re.search(r'\bthis (?:project|library|package|module|instrumentation)\b',t,re.I):continue
        if not re.search(r'\b(?:is (?:being )?|has (?:been )?)(?:migrated|moved|moving|migrating|relocated|transferred) to\b',t,re.I):continue
        if re.search(r'\b(?:if|unless|except|not|cancelled|canceled|reverted|no longer|only|instead|proposed|previously)\b',t,re.I):continue
        destinations=set(re.findall(r'https://github\.com/([A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+)(?=[/>\s])',t))
        if len(destinations)!=1:continue
        slots.append(dict(start=i+1,end=j,bodySha=digest(raw.encode()),destination=next(iter(destinations))))
    return slots
def main():
    manifests=fetch([f for f in tree if PurePosixPath(f).name=='pyproject.toml'])
    linked={}
    for m,data in manifests.items():
        d=tomllib.loads(data.decode()).get('project',{})
        name=d.get('readme')
        if isinstance(name,dict):name=name.get('file')
        if not name or PurePosixPath(name).name!=name:continue
        rel=str(PurePosixPath(m).with_name(name))
        if rel in tree:linked[rel]=m
    docs=fetch(list(linked))
    rows=[]
    for f,data in docs.items():
        m=linked[f]
        t=data.decode()
        hints=[i+1 for i,l in enumerate(t.splitlines()) if re.search(r'\b(?:migrat\w*|mov(?:e|ing|ed)|transfer\w*|relocat\w*|successor|future development)\b',l,re.I)]
        rows.append(dict(manifest=m,readme=f,manifestSha=digest(manifests[m]),fileSha=digest(data),hits=scan(t),hints=hints))
    def owner(f):
        return next((str(p/'pyproject.toml') for p in PurePosixPath(f).parents if str(p/'pyproject.toml') in manifests),None)
    matched=[r for r in rows if r['hits']]
    routed={}
    for task in ['genai','http']:
        d=json.loads((HERE/'otel'/(task+'.json')).read_bytes())
        m=owner(d['first'])
        selected=[r for r in matched if r['manifest']==m]
        assert len(selected)==(1 if task=='genai' else 0)
        if selected:
            r,=selected
            slot,=r['hits']
            f=r['readme']
            assert d['files'][f].encode()==docs[f]
            ptr='Package guidance · '+f+'#L'+str(slot['start'])+'-L'+str(slot['end'])
            text='\n'.join(d['files'][f].splitlines()[slot['start']-1:slot['end']])
            assert ptr==d['cards']['B'] and ptr+'\n'+text==d['cards']['C']
        routed[task]=dict(manifest=m,selected=len(selected))
    results=dict(pin=PIN,manifests=len(manifests),linked=len(linked),matched=len(matched),routed=routed,rows=rows)
    target=HERE/'lookup.json'
    if target.exists():assert json.loads(target.read_bytes())==results
    else:
        with target.open('x',encoding='utf-8') as out:json.dump(results,out,indent=2)
    print({k:v for k,v in results.items() if k!='rows'})
    for r in rows:
        if r['hits'] or r['hints']:print(r['readme'],r['hints'][:7],len(r['hits']))
if __name__=='__main__':main()
