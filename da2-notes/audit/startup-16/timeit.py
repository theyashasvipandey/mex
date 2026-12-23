from build import *
def fixture(tag,mode):
 d=runroot/(tag+'-'+mode);repo=d/'repo';home=d/'mex';m=home/'.mex';f=repo/'src/a.ts'
 (repo/'.git').mkdir(parents=True);save(f,b'export const a = 1;\n');root=str(repo.resolve()).lower()
 short=hashlib.sha256(root.encode()).hexdigest()[:24]
 enc=lambda x:json.dumps(x,separators=(',',':'),sort_keys=True).encode()
 save(m/'hook-checkouts'/(short+'.json'),enc(dict(version=1,project_id='g-0123456789abcdef01234567',root=root,state='on',off_until='',provisional=False)))
 save(m/'controls.json',b'{"version":1,"off":false,"capture":true}')
 if mode=='on':
  save(m/'location',(str(m.resolve()).lower()+'\n').encode())
  src=B/tag if tag in ('beta','head') else J
  ddl=sorted((src/'native/record/schema/hooks').glob('*.sql'));assert ddl
  db=sqlite3.connect(m/'hooks.db')
  db.executescript('PRAGMA journal_mode=WAL; PRAGMA synchronous=NORMAL; PRAGMA foreign_keys=ON; BEGIN IMMEDIATE;\n'+'\n'.join(x.read_text('utf8') for x in ddl)+f'\nPRAGMA user_version={len(ddl)}; COMMIT;')
  db.close()
 env={**base,**{k:str(home) for k in ['MEX_HOME','HOME','USERPROFILE','APPDATA','LOCALAPPDATA','TEMP','TMP']},'GOMAXPROCS':'2'}
 payload=enc(dict(hook_event_name='PreToolUse',session_id='timing',cwd=str(repo),tool_name='Read',tool_input=dict(file_path=str(f))))
 save(d/'payload.json',payload)
 return m,repo,env,payload
def launch(tag,mode,trace=False):
 m,repo,env,payload=fixtures[tag,mode]
 cmd=[str(exes[tag])]+(['--version'] if mode=='version' else ['claude-code','PreToolUse'])
 if trace:cmd+=['--delivery-trace']
 t=time.perf_counter_ns()
 r=subprocess.run(cmd,input=payload,capture_output=True,cwd=repo,env=env,timeout=5,check=True)
 dt=(time.perf_counter_ns()-t)/1e6
 assert r.stdout==((meta[tag]['version']+'\n').encode() if mode=='version' else b'{}\n'),(tag,mode,r.stdout)
 if trace:return r.stderr.decode()
 assert r.stderr==b'',(tag,mode,r.stderr[:250])
 return dt
def stats(l):
 l=sorted(l);return dict(p50=round(l[len(l)//2],4),p95=round(l[len(l)*95//100],4),max=round(l[-1],4))
def count(tag):
 return observers[tag].execute("SELECT coalesce(sum(value),0) FROM counters_go WHERE name='agent:claude-code:hook.calls'").fetchone()[0]
def pending(tag):
 path=fixtures[tag,'on'][0]/'counters-pending'
 if not path.exists():return 0
 return sum(int(p[2]) for s in path.read_text().splitlines() if len(p:=s.split('\t'))==3 and p[1].endswith(':hook.calls'))
runroot=B/sys.argv[1]
assert runroot.parent==B and not runroot.exists()
T=sys.argv[2:]
assert T and all(t.isalnum() for t in T)
exes={t:(RC/'deployment.exe' if t=='rc8' else B/(t+'.exe')) for t in T}
exes['floor']=RC/'floor.exe'
meta={t:json.loads(exes[t].with_suffix('.json').read_bytes()) for t in T}
for t in T:assert sha(exes[t])==meta[t]['hash']
keys=[('floor','off')]+[(t,m) for m in ['version','off','on'] for t in T]
fixtures={k:fixture(*k) for k in keys}
observers={};last={};writes={t:[] for t in T};warm=[];rows=[]
t0=time.monotonic()
for i in range(-10,200):
 order=keys[i%len(keys):]+keys[:i%len(keys)]
 if (i//len(keys))%2:order=order[::-1]
 row={t+'-'+m:launch(t,m) for t,m in order}
 if i<0:
  warm.append(row)
  if i==-1:
   for t in T:
    observers[t]=sqlite3.connect((fixtures[t,'on'][0]/'hooks.db').as_uri()+'?mode=ro',uri=True)
    last[t]=count(t);assert last[t]+pending(t)==10,(t,last[t],pending(t))
 else:
  rows.append(row)
  for t in T:
   c=count(t);assert last[t]<=c<=i+11
   if c>last[t]:writes[t].append(i)
   last[t]=c
  if len(rows)%50==0:print(len(rows),time.monotonic()-t0,flush=True)
assert all(not (m/'hook-errors.json').exists() for m,*_ in fixtures.values())
hits={t:[last[t],pending(t)] for t in T}
for t in T:
 observers[t].close()
 assert sum(hits[t])==10+len(rows),(t,hits)
dist={k:stats([r[k] for r in rows]) for k in rows[0]}
diff={t+'-'+m:stats([r[T[-1]+'-'+m]-r[t+'-'+m] for r in rows]) for t in T[:-1] for m in ['version','off','on']}
p95={k:round(v['p95']-dist['floor-off']['p95'],4) for k,v in dist.items()}
out=dict(meta=meta,floor=sha(exes['floor']),harness=sha(Path(__file__)),n=len(rows),writes=writes,hits=hits,elapsed=time.monotonic()-t0,ms=dist,p95overfloor=p95,pairedDelta=diff)
save(runroot/'results.json',dict(**out,warm=warm,rows=rows))
del out['meta'];print(out,flush=True)
for t in T:
 for mode in ['off','on']:
  traces=[launch(t,mode,True) for _ in range(32)]
  save(runroot/(t+'-'+mode+'.json'),traces)
  phase={}
  for data in traces:
   prev=0
   for line in data.splitlines():
    if not line.startswith('delivery phase hook-'):continue
    k,v=line.split()[2:];now=int(v)/1e6;phase.setdefault(k[5:],[]).append(now-prev);prev=now
  print(t,mode,{k:round(statistics.median(vals),3) for k,vals in phase.items()})

