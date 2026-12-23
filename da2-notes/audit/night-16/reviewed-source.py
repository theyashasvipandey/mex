from pathlib import Path as P
import json, subprocess, hashlib, zipfile, sys, re
assert __debug__
n=P(__file__).resolve().parent
j=n.parents[1]/'join'
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def git(*args):return subprocess.check_output(['git',*args],cwd=j,stderr=subprocess.PIPE).decode().strip()
def read(p):return json.loads(p.read_bytes())
def dump(p,item):
 b=(json.dumps(item,indent=2,ensure_ascii=False)+'\n').encode()
 if p.exists():assert p.read_bytes()==b,p
 else:
  assert sys.argv[1]=='seal'
  with p.open('xb')as f:f.write(b)
assert sha(n/'sources.json')=='1bd88ee17bb64dcf13b57fcd0abdfc195dfdd8f7b824b75e43a788708d10b17c'
pinned=read(n/'sources.json')
assert pinned['head']==git('rev-parse','HEAD')and pinned['branch']==git('branch','--show-current')
assert not git('diff','--cached','--name-only')
git('diff','--check')
for file,h in pinned['artifacts'].items():assert sha(n/file)==h
for file,h in pinned['files'].items():assert sha(j/file)==h,file
paths=sorted(set(git('diff','--name-only','HEAD').splitlines()+git('ls-files','-o','--exclude-standard').splitlines()))
extra=sorted(set(paths)-pinned['files'].keys())
assert extra==['src/telemetry/__tests__/background.test.ts','test/__snapshots__/help.test.ts.snap','test/agent-defaults-cli.test.ts','test/learning-config-cli.test.ts'],extra
assert len(paths)==74
files={}
for path in paths:
 assert re.match('^(?:native/|src/telemetry/__tests__/background.test.ts|src/learn-deeper/|docs/design/learn-deeper.md|test/)',path) and not '..' in path.split('/')
 f=j/path
 assert f.is_file() and not f.is_symlink()
 assert f.suffix in ('.go','.ts','.snap','.md')
 body=f.read_bytes()
 assert not re.search(rb'(?i)(github_pat_|ghp_[a-z0-9]{28}|-----BEGIN (?:[A-Z ]+ )?PRIVATE KEY|C:[/\\]+mex-test-tmp)',body),path
 files[path]=sha(f)
v=dict(head=pinned['head'],branch=pinned['branch'],productionSeal=sha(n/'sources.json'),addedTestPaths=extra,files=files,prior=pinned['prior'],overnightDelta=sorted(extra+pinned['delta']))
dump(n/'reviewed-source.json',v)
dest=n/'reviewed-source.zip'
if not dest.exists():
 assert sys.argv[1]=='seal'
 with zipfile.ZipFile(dest,'x',compression=zipfile.ZIP_DEFLATED,compresslevel=6)as z:
  for p in paths:z.write(j/p,p)
with zipfile.ZipFile(dest)as z:
 assert z.namelist()==paths and z.testzip()is None
 for path,h in files.items():assert hashlib.sha256(z.read(path)).hexdigest()==h
print(len(files),'files,',len(v['overnightDelta']),'updated since previous capture')
print('manifest',sha(n/'reviewed-source.json'),'archive',sha(dest))
