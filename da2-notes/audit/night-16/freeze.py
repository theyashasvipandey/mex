from pathlib import Path as P
import json,subprocess,hashlib,sys,os
assert __debug__
n=P(__file__).resolve().parent
j=n.parents[1]/'join'
x=n.parent/'outcome-16'
def load(p):return json.loads(p.read_bytes())
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def git(*args):return subprocess.check_output(['git',*args],cwd=j).decode().strip()
def save(p,d):
 b=(json.dumps(d,indent=2,ensure_ascii=False)+'\n').encode()
 if p.exists():assert p.read_bytes()==b,p
 elif sys.argv[1]=='seal':
  with p.open('xb')as f:f.write(b)
 else:raise AssertionError(str(p))
assert sys.argv[1]in ('seal','verify')
assert sha(x/'sources.json')=='7c06866c798f7d98166bf583260beb99f444dd41520034f75e9641d61b61c772'
old=load(x/'sources.json')
head=git('rev-parse','HEAD');branch=git('branch','--show-current')
assert head==old['head'] and branch==old['branch']
assert not git('diff','--cached','--name-only')
subprocess.run(['git','diff','--check'],cwd=j,capture_output=True,check=True)
files={p:sha(j/p) for p in sorted(set(git('ls-files','-m','-o','--exclude-standard').splitlines()))}
assert set(old['files'])<=set(files)
delta=[k for k,h in files.items() if old['files'].get(k)!=h]
assert len(delta)==30 and len(files)==70,(len(delta),len(files))
assert not any(f.startswith('scripts/gates/') for f in files)
assert files['native/delivery/task_read.go']==sha(n/'focus/guard.go')==load(n/'retention/ext-alt-guard-summary.json')['sha256']
assert files['native/delivery/review_subject_test.go']==sha(n/'focus/guard_test.go')
for part in ['earlier','edits']:
 assert sha(n/f'retention/ext-alt-named-{part}.json')==sha(n/f'retention/ext-alt-guard-{part}.json')
assert sha(n/'rc6.exe')=='f96df8228fec88b09fc9ba7dc083f05406c21d35e282abd7bc4da13329eb69b9'
assert sha(n/'rc5.exe')=='9398fda681ac5bed1c3b15018e4b63c679a9534755c685094517738ee4a68798'
assert sha(n/'behavior6.exe')=='995c007ed62adf92e3aa05abd137fdf48acac2a5177ac68585d5a5bf96cc25df'
artifacts={f:sha(n/f)for f in ('rc4.exe','rc5.exe','rc6.exe','behavior6.exe','rust-target/release/mex-graph.exe','freeze.py')}
d=dict(head=head,branch=branch,files=files,delta=delta,prior=sha(x/'sources.json'),artifacts=artifacts)
save(n/'sources.json',d)
print(len(files),'files over HEAD;',len(delta),'changes since outcome-16;',sha(n/'sources.json'))
