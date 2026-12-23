"""Grade literal post-edit bytes without loading code from a response."""
import json,re,sys,tomllib
from pathlib import Path
root=Path(__file__).resolve().parent
d=json.loads(Path(sys.argv[1]).read_bytes())
id=d['id']
src=json.loads((root/(id+'.json')).read_bytes())
first=src['first']
before=src['files']
after=d['files']
changed=[k for k in before if before[k]!=after[k]]
s=after[first]
old=before[first]
checks={'applies':not d.get('invalid') and d.get('answer',{}).get('action')=='patch'}
if id=='catalog':
    try:
        a=tomllib.loads(s)
        b=tomllib.loads(old)
        checks['catalog_only']=changed==[first]
        checks['upgrade']=a['versions']['agp']=='9.0.1' and a['versions']['androidTools']=='32.0.1'
        k='tools-layoutlib-api'
        av=a['libraries'][k]['version']
        checks['independent']=av=='32.0.1' or (isinstance(av,dict) and av.get('ref') not in b['versions'] and a['versions'].get(av.get('ref'))=='32.0.1')
        if isinstance(av,dict) and av.get('ref') not in b['versions']:
            a['versions'].pop(av.get('ref'),None)
        a['libraries'][k]['version']=b['libraries'][k]['version']
        b['versions'].update(agp='9.0.1',androidTools='32.0.1')
        checks['retained']=a==b
    except Exception:
        checks['valid_catalog']=False
elif id=='framework':
    from difflib import ndiff
    added=' '.join(l[2:] for l in ndiff(old.splitlines(),s.splitlines()) if l.startswith('+ '))
    checks['scope']=changed==[first] and old.count('```')==s.count('```')
    checks['integration']='kotest' in added.lower() and 'setup' in added.lower() and 'teardown' in added.lower()
    checks['support']=bool(re.search(r'\b(?:not|only|outside|without|isn.t|aren.t|no |own|yourself|unsupported|unofficial|maintain|consumer)',added,re.I))
    checks['existing_jupiter']='fun setup(testInfo: TestInfo)' in s and 'paparazzi.teardown()' in s
elif id=='codes':
    p='backend/src/utils/next-actions.ts'
    key='DATABASE_VIEW_REFRESH_PENDING'
    h='WAIT_FOR_VIEW_REFRESH'
    msg='Wait for the view refresh to finish, then retry.'
    checks['boundary']=set(changed)=={first,p} and h not in s and msg not in s
    block=s.split('const databaseErrorCodes = [')[-1].split('] as const')[0]
    checks['stable']=s.count(key)==1 and ("'"+key+"'") in block and '...databaseErrorCodes' in s
    checks['hint']=after[p].count(h)==1 and re.search(h+r"""\s*:\s*['"]"""+re.escape(msg),after[p]) is not None and 'keyof typeof NEXT_ACTIONS' in after[p]
    checks['additive']=all(set(x.strip() for x in before[k].splitlines() if x.strip())<=set(x.strip() for x in after[k].splitlines()) for k in (p,first))
elif id=='endpoint':
    import difflib
    checks['scope']=changed==[first]
    oldmsg='no base URL configured: set vllm_key_config.url on the key'
    assert old.count(oldmsg)==1
    a,b=old.split(oldmsg)
    added=' '.join(x[2:] for x in difflib.ndiff(old.splitlines(),s.splitlines()) if x.startswith('+ '))
    checks['message']='vllm_key_config.url' in added and re.search(r'\bvllm\b',added,re.I) is not None
    checks['preserve_routes']=s.startswith(a) and s.endswith(b) and '"' not in s[len(a):-len(b)]
else:raise ValueError(id)
print(json.dumps(dict(pass_all=all(checks.values()),changed=changed,checks=checks)))
