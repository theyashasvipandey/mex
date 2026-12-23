"""Synthetic offline Windows startup comparison. Private files, no user sessions."""
import os,sys,hashlib,statistics,subprocess,json,sqlite3,io,time,zipfile
from pathlib import Path
B=Path(__file__).resolve().parent
D=B.parents[1]
J=D/'join'
RC=B.parent/'ready-16/latency'
assert B.as_posix().lower()=='c:/mex-test-tmp/da2/audit/startup-16' and __debug__
base={k:v for k,v in os.environ.items() if k.upper() in {'SYSTEMROOT','WINDIR','PATH','PATHEXT','COMSPEC','SYSTEMDRIVE','PROCESSOR_ARCHITECTURE','NUMBER_OF_PROCESSORS'}}
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def save(p,data):
 p=B/p
 assert B in p.resolve().parents
 by=data if isinstance(data,bytes) else json.dumps(data,indent=2).encode()
 p.parent.mkdir(exist_ok=True,parents=True)
 if p.exists():assert by==p.read_bytes(),p
 else:
  with p.open('xb') as f:f.write(by)
def buildenv():
 env=base.copy()
 for k in ['TEMP','TMP','GOTMPDIR','HOME','USERPROFILE','APPDATA','LOCALAPPDATA','GOCACHE','GOPATH','MEX_HOME']:
  p=B/'build'/k;p.mkdir(parents=True,exist_ok=True);env[k]=str(p)
 env.update(GOROOT='C:/Program Files/Go',GOENV='off',GOFLAGS='',GOWORK='off',GOOS='windows',GOARCH='amd64',GOAMD64='v1',CGO_ENABLED='0',GOPROXY='off',GOSUMDB='off',GOTOOLCHAIN='local',GOMAXPROCS='2',GOMODCACHE='C:/Users/yasha/go/pkg/mod',GOCACHEPROG='"'+sys.executable+'" -B '+str(RC/'reader.py'),GIT_OPTIONAL_LOCKS='0',GIT_TERMINAL_PROMPT='0',GIT_ALLOW_PROTOCOL='file')
 return env
def go(root,*args):
 return subprocess.run(['C:/Program Files/Go/bin/go.exe',*args],cwd=root,env=buildenv(),check=True,timeout=160,stdout=subprocess.PIPE).stdout
def build(tag):
 assert tag in ('beta','head')
 commit={'beta':'0c998ca5092d7e8e403284373f8e5f429d62c6d4','head':'d13c12fe2980aeb60870bc7c3fad9aaa730f9fc3'}[tag]
 archive=zipfile.ZipFile(io.BytesIO(subprocess.run(['git','archive','--format=zip',commit,'--','native','package.json'],cwd=J,env=buildenv(),check=True,stdout=subprocess.PIPE).stdout))
 for path in archive.namelist():
  if not path.endswith('/'):save(Path(tag)/path,archive.read(path))
 meta=json.loads((RC/'deployment.json').read_bytes())
 v=json.loads((B/tag/'package.json').read_bytes())['version']
 ld=meta['ld'].replace(meta['version'],v)
 out=B/(tag+'.exe')
 assert not out.exists()
 opts=['build','-p','1',*meta['opts'],'-ldflags',ld,'-o',str(out),'./cmd/mex-hook']
 go(B/tag/'native',*opts)
 save(tag+'.version',go(B/tag/'native','version','-m',str(out)))
 data=dict(commit=commit,version=v,hash=sha(out),bytes=out.stat().st_size,opts=opts,go=go(B/tag/'native','version').decode().strip())
 print(data,flush=True)
 save(tag+'.json',data)
if __name__=='__main__':build(sys.argv[1])

