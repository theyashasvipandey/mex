from pathlib import Path
import subprocess,os,json,time,hashlib,statistics,random
root=Path(__file__).resolve().parent
home=root/'profiler'
repo=home/'repo'
d=home/'.mex'
for f in (repo/'.git',repo/'src',d/'hook-checkouts'):f.mkdir(exist_ok=True,parents=True)
path=repo/'src/a.ts'
path.write_text('export const a = 1;\n')
key=str(repo.resolve()).lower()
(d/'hook-checkouts'/(hashlib.sha256(key.encode()).hexdigest()[:24]+'.json')).write_text(json.dumps(dict(version=1,project_id='g-0123456789abcdef01234567',root=key,state='on',off_until='',provisional=False)))
(d/'controls.json').write_text('{"version":1,"off":false,"capture":true}')
env={**os.environ,'MEX_HOME':str(home),'MEX_BACKGROUND':'0'}
payload=json.dumps(dict(hook_event_name="PreToolUse",session_id="timing",cwd=str(repo),tool_name="Read",tool_input={"file_path":str(path)})).encode()
args=['claude-code','PreToolUse']
arms={'bare':('floor.exe',args),'loaded':('personal.exe',[]),'parent':('before.exe',args),'candidate':('personal.exe',args)}
def run(name):
    exe,cmd=arms[name]
    t=time.perf_counter()
    p=subprocess.run([str(root/exe),*cmd],input=payload,env=env,capture_output=True)
    total=(time.perf_counter()-t)*1000
    assert p.returncode==0 and p.stdout==b'{}\n',(p.returncode,p.stdout,p.stderr[-120:])
    return total
rng=random.Random(9183789)
cycles=[]
for i in range(210):
    order=list(arms)
    rng.shuffle(order)
    cycle={x:run(x) for x in order}
    if i>=10: cycles.append(cycle)
(root/'profile-samples.json').write_text(json.dumps(cycles))
def summary(xs):return [round(a,3) for a in (statistics.median(xs),sorted(xs)[int(.95*len(xs))-1])]
for name in arms:print(name,summary([c[name] for c in cycles]))
for a,b in [('candidate','parent'),('candidate','loaded'),('loaded','bare'),('candidate','bare')]:
    dv=[c[a]-c[b] for c in cycles]
    boot=sorted(statistics.median(rng.choices(dv,k=len(dv))) for _ in range(3000))
    print(a,b,'paired medians',round(statistics.median(dv),3),'descriptive bootstrap', round(boot[75],3),round(boot[2924],3))
