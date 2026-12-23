"""Windows warm native selector microbenchmark. Offline, one serial ABBA block."""
import hashlib,json,subprocess,os
from math import ceil
from pathlib import Path
w=Path(__file__).resolve().parent
ov=w.parent/'serve-15/overhead'
native=w.parents[1]/'join/native'
src=native/'delivery'
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def write(f,obj):
 with (w/f).open('x') as h:json.dump(obj,h,indent=2)
def read(f):return json.loads(f.read_bytes())
env={**os.environ,'GOTOOLCHAIN':'local','GOPROXY':'off','GOSUMDB':'off'}
sha={'previous':digest(w/'reference/native/delivery/task_read.go'),'current':digest(src/'task_read.go')}
assert sha['previous']==read(w/'reference/manifest.json')['files']['native/delivery/task_read.go']
assert sha['current']=='3ae7ed7c8f64bbb5d52cdb842717f2116c84d82234ae120a0e05858e4b9e7f6d'
for cohort in read(ov/'inputs.json'):
 for f in cohort['files']:assert digest(Path(f['src']))==f['hash']
for name in sha:
 for harness in ('overhead','batched'):
  ghost=src/(harness+'_private_test.go')
  assert not ghost.exists()
  extra=ov/ghost.name
  stored=read(ov/('deferred.'+('measure' if harness=='overhead' else harness)+'.evidence.json'))
  assert digest(extra)==stored['harness'] and digest(ov/'inputs.json')==stored['inputs']
  overlay={str(ghost):str(extra),str(src/'task_read_test.go'):str(w/'empty_test.go')}
  if name=='previous':overlay[str(src/'task_read.go')]=str(w/'reference/native/delivery/task_read.go')
  if name=='previous':
   overlay[str(src/'moments.go')]=str(w/'reference/native/delivery/moments.go')
   overlay[str(native/'internal/shellparse/shell.go')]=str(w/'slices/shell.go.original')
  file=w/f'{name}-{harness}.overlay.json'
  if not file.exists():write(file,{'Replace':overlay})
  assert read(file)=={'Replace':overlay}
runs=[]
for i,name in enumerate(['previous','current','current','previous']):
 for harness in ('overhead','batched'):
  mode='Overhead' if harness=='overhead' else 'Batched'
  file=w/f'{name}-{harness}.overlay.json'
  args=['go','test','-mod=readonly','-vet=off','-overlay='+str(file),'-count=1','-run',f'^Test{mode}Private$','-v','./delivery']
  res=subprocess.run(args,cwd=native,env=env,encoding='utf8',capture_output=True,timeout=120)
  assert res.returncode==0,(res.stderr+res.stdout)[-1300:]
  rows=[json.loads(line.split('TIMING ')[1]) for line in res.stdout.splitlines() if 'TIMING ' in line]
  assert len(rows)==3
  for x in rows:
   assert x['validated'] and x['bytes']==40+x['usable'] and all(s['bound'] for s in x['samples'])
  runs.append(dict(i=i,name=name,method=harness,rows=rows))
  print('done',i,name,harness,flush=True)
out={}
for name in sha:
 for run in runs:
  if run['name']!=name:continue
  key='save' if run['method']=='overhead' else 'estimate'
  for x in run['rows']:
   out.setdefault(name,{}).setdefault(x['name'],{}).setdefault(key,[]).extend(s[key] for s in x['samples'])
for name in out:
 for cohort,v in out[name].items():
  for k,a in list(v.items()):
   v[k]=[round(sorted(a)[ceil(p*len(a))-1]/1e6,4) for p in (.5,.95)]
  print(name,cohort,v)
write('timing.json',dict(source=sha,values=out,runs=runs))
