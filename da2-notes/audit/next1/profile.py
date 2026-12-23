from pathlib import Path
import os,subprocess,statistics,hashlib,json,time,re,random,sys
root=Path(__file__).resolve().parent
home=root/'prof-h'
repo=home/'repo'
mex=home/'.mex'
for p in (repo/'.git',repo/'src',mex/'hook-checkouts'):p.mkdir(exist_ok=True,parents=True)
file=repo/'src/a.ts';file.write_text("export const a = 1;\n")
record={'version':1,'project_id':'g-0123456789abcdef01234567','root':str(repo.resolve()),'state':'on','off_until':'','provisional':False}
record['root']=str(repo.resolve()).lower()
s=hashlib.sha256(record['root'].encode()).hexdigest()
(mex/'hook-checkouts'/(s[:24]+'.json')).write_text(json.dumps(record))
(mex/'controls.json').write_text('{"version":1,"off":false,"capture":true}')
env={**os.environ,'MEX_HOME':str(home),'MEX_BACKGROUND':'0'}
b=json.dumps(dict(hook_event_name="PreToolUse",session_id="timing",cwd=str(repo),tool_name="Read",tool_input={"file_path":str(file)})).encode()
def run(exe,cmd,debug=False):
    t=time.perf_counter()
    p=subprocess.run([str(root/exe),*cmd],input=b,env={**env,**({'GODEBUG':'inittrace=1'} if debug else {})},capture_output=True)
    assert p.returncode==0 and p.stdout==b'{}\n',(p.returncode,p.stdout,p.stderr[-120:])
    return (time.perf_counter()-t)*1e3,p.stderr.decode()
exe='../decision2/ordered.exe'
args=['claude-code','PreToolUse']
init=run(exe,args+['--delivery-trace'],True)[1]
(root/'init.txt').write_text(init)
print(init.splitlines()[-12:],flush=True)
cases=[('bare','bare.exe',args),('only-main',exe,[]),('no-home',exe,args),('profile',exe,args+['--delivery-trace'])]
for extra in sys.argv[1:]:cases.append((extra,extra,args))
rows={p:[] for p,_,_ in cases}
phases={}
for i in range(66):
 random.Random(i).shuffle(cases)
 for name,e,c in cases:
  env['MEX_HOME']=str(home) if name!='no-home' else str(root/'nothing')
  total,err=run(e,c)
  if i<6:continue
  rows[name].append(total)
  if name=='profile':
   for label,ns in re.findall('delivery phase (.*) ([0-9]+)',err): phases.setdefault(label,[]).append(int(ns)/1e6)
def summary(xs):return [round(a,3) for a in (min(xs),statistics.median(xs),sorted(xs)[int(.95*len(xs))-1])]
for k,v in rows.items():print(k,summary(v))
for k,v in phases.items():print(k,summary(v))
