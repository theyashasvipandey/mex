from pathlib import Path
import sys, hashlib, subprocess as sp, json, tomllib, ast, re
assert __debug__
here=Path(__file__).resolve().parent/'click-check'
here.mkdir(exist_ok=True)
n=here.parents[1]/'night-16'
def load(path):return json.loads(path.read_bytes())
def sha(b):return hashlib.sha256(b).hexdigest()
def pin(path):return sha(path.read_bytes())
def write(path,b):
 if isinstance(b,str):b=b.encode()
 if path.is_file():assert path.read_bytes()==b,path
 else:
  with path.open('xb') as file:file.write(b)
def save(path,data):write(path,json.dumps(data,indent=2,ensure_ascii=False)+'\n')
import subprocess as sp,hashlib
bar=load(n/'holdout/inventory-click.json')['bare']
def get(*args):return sp.check_output(['git','--git-dir',bar,*args]).decode()
zlist=[z for f in ('holdout','extension') for z in load(n/f'{f}/cases.json')if z['repo']=='click']
assert Path(bar).resolve()==Path('C:/mex-test-tmp/da2/scratch/nr/git/v5-click.git')
assert [z['id']for z in zlist]==['h01','h07','h08']

wants={'colorama','iniconfig','packaging','pluggy','pygments','pytest'}
for z in zlist:
 rows=[]
 for p in tomllib.loads(get('show',z['fix']+':uv.lock'))['package']:
  if p['name'] not in wants:continue
  w,=[v for v in p['wheels']if v['url'].endswith('none-any.whl')]
  assert re.fullmatch('sha256:[a-f0-9]{64}',w['hash']) and re.fullmatch(r'[0-9.]+',p['version'])
  rows.append(p['name']+'=='+p['version']+' --hash='+w['hash'])
 assert len(rows)==6
 write(here/'requirements.txt','\n'.join(sorted(rows))+'\n')
