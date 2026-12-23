from build import *
import re,shutil,ctypes,random
from ctypes import wintypes as w
P=B/'imports'
R=B/'frozen/native'
assert sys.platform=='win32'
cases={'os':'','net':'net','win':'golang.org/x/sys/windows','sqlite':'modernc.org/sqlite','hook':'github.com/mex-memory/mex/native/internal/hook'}
main=R/'cmd/mex-hook/main.go'
expected=(json.loads((B/'pkg.json').read_bytes())['version']+'\n').encode()
def probe(t,imp):
 code='package main\nimport (\n  "os"\n  "io"\n'
 if imp:code+='  _ "'+imp+'"\n'
 code+=')\nfunc main(){_,_ = io.WriteString(os.Stdout,'+json.dumps(expected.decode())+'); os.Exit(0)}\n'
 diag=P/(t+'.go')
 save(diag,code.encode())
 overlay=P/(t+'.json')
 save(overlay,dict(Replace={str(main):str(diag)}))
 out=P/(t+'.exe')
 assert not out.exists()
 assert shutil.disk_usage(B).free > 1792*1024*1024
 go(R,'build','-buildvcs=false','-mod=readonly','-trimpath','-tags=','-ldflags','-s -w','-p','1','-overlay',str(overlay),'-o',str(out),'./cmd/mex-hook')
 print(t,out.stat().st_size,sha(out)[:12],flush=True)
 return out
def bootstrap(delta,size):
 rng=random.Random(4722)
 split=[delta[i:i+size] for i in range(0,len(delta),size)]
 m=statistics.median
 dist=sorted(m(sum(rng.choices(split,k=len(split)),[])) for _ in range(2000))
 return [round(v,4) for v in [m(delta),dist[50],dist[-51]]]
def metrics(values):
 y=sorted(values)
 return [round(v,4) for v in [statistics.median(y),y[int(len(y)*.95)],max(y)]]
def run():
 exes={t:P/(t+'.exe') for t in cases}
 exes.update(pkg=B/'pkg.exe',real=B/'real.exe')
 for t in ['pkg','real']:assert sha(exes[t])==json.loads((B/(t+'.json')).read_bytes())['hash']
 meta={t:{'hash':sha(exe),'bytes':exe.stat().st_size} for t,exe in exes.items()}
 assert len({v['hash'] for v in meta.values()})==len(meta)
 home=P/'home';home.mkdir()
 env={**base,**{k:str(home) for k in ['MEX_HOME','HOME','USERPROFILE','APPDATA','LOCALAPPDATA','TEMP','TMP']},'GOMAXPROCS':'2'}
 clock=time.perf_counter_ns
 k32=ctypes.WinDLL('kernel32',use_last_error=True)
 cyc=k32.QueryProcessCycleTime
 cyc.argtypes=[w.HANDLE,ctypes.POINTER(ctypes.c_uint64)]
 cyc.restype=w.BOOL
 def measure(t):
  cmd=[str(exes[t]),'--version']
  start=clock()
  with subprocess.Popen(cmd,stdin=subprocess.DEVNULL,stdout=subprocess.PIPE,stderr=subprocess.PIPE,env=env,cwd=home,bufsize=0) as p:
   spawned=clock()
   first=p.stdout.read(1)
   visible=clock()
   payload=first+p.stdout.read()
   stderr=p.stderr.read()
   rc=p.wait(timeout=5)
   end=clock()
   cycles=ctypes.c_uint64()
   assert cyc(int(p._handle),ctypes.byref(cycles)),ctypes.get_last_error()
  assert payload==expected and not stderr and rc==0,(t,payload,stderr,rc)
  return [(end-start)/1e6,(spawned-start)/1e6,(visible-spawned)/1e6,(end-visible)/1e6,cycles.value/1e6]
 order=list(exes)
 samples=[]
 warm=[]
 t0=time.monotonic()
 for i in range(-10,140):
  off=i%len(order)
  rot=order[off:]+order[:off]
  if i//len(order)%2:rot=rot[::-1]
  row={t:measure(t) for t in rot}
  if i<0:warm.append(row)
  else:samples.append(row)
  if len(samples) in [70,140]:print('n',len(samples),'elapsed',time.monotonic()-t0,flush=True)
 columns=['wall_ms','spawn_ms','until_first_after_spawn_ms','after_first_ms','mcycles']
 stats={t:{name:metrics([r[t][i] for r in samples]) for i,name in enumerate(columns)} for t in order}
 delta={}
 for a,b in zip(order[1:],order):
  delta[a+'-'+b]={name:bootstrap([r[a][i]-r[b][i] for r in samples],len(order)*2) for i,name in enumerate(columns)}
 for a,b in [('real','os'),('sqlite','os'),('hook','sqlite'),('real','hook')]:
  delta[a+'-'+b]={name:bootstrap([r[a][i]-r[b][i] for r in samples],len(order)*2) for i,name in enumerate(columns)}
 save(P/'results.json',dict(meta=meta,harness=sha(Path(__file__)),env_keys=list(env),clock=time.get_clock_info("perf_counter").__dict__,columns=columns,warm=warm,samples=samples,stats=stats,delta=delta))
 for t,d in stats.items():print(t,'medians',[x[0] for x in d.values()],'p95',d['wall_ms'][1])
 for k,d in delta.items():print(k,d['wall_ms'],'cpu',d['mcycles'])
 traces={}
 for t in exes:
  traces[t]=[]
  for i in range(6):
   r=subprocess.run([str(exes[t]),'--version'],stdin=subprocess.DEVNULL,capture_output=True,env=dict(env,GODEBUG='inittrace=1'),cwd=home,check=True,timeout=5)
   assert r.stdout==expected
   data=r.stderr.decode()
   traces[t].append(data)
  names=[re.findall(r'^init (\S+) @[\d.]+ ms, ([\d.]+) ms clock, (\d+) bytes, (\d+) allocs',s,re.M) for s in traces[t]]
  print(t,'ninit',len(names[0]),'allocation count',sum(int(row[3]) for row in names[0]),'bytes allocated',sum(int(row[2]) for row in names[0]))
 save(P/'traces.json',traces)
if sys.argv[1]=='build':
 for t,imp in cases.items():probe(t,imp)
elif sys.argv[1]=='run':run()

