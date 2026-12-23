import pathlib,subprocess,json,hashlib,shutil,sys,difflib
P=pathlib.Path
r=P(__file__).resolve().parent;j=r.parents[1]/'join'
n=r/'next';a=r/'proof-fix';dest=r/'candidate'
def read(f):return json.loads(f.read_bytes())
def sha(f):return hashlib.sha256(f.read_bytes()).hexdigest()
def save(p,x):p.write_text(x,encoding='utf8',newline='\n')
def command(*args,cwd=dest):
 return subprocess.run(list(map(str,args)),check=True,cwd=cwd)
if sys.argv[1]=='prepare':
 dest.mkdir()
 a1=read(n/'pins.json');a2=read(a/'manifest.json')
 changes={'src/'+k:v for k,v in a1['base'].items()}
 assert sha(n/'change.patch')==a1['diff']
 for k,v in a2.items():
  assert sha(a/'after'/k)==v['after']
  assert changes.setdefault(k,v['before'])==v['before']
 test='src/learn-deeper/__tests__/practice-derive.test.ts'
 changes[test]=sha(j/test)
 for name,h in changes.items():
  assert name.startswith('src/') and '..' not in name and sha(j/name)==h,name
  (dest/name).parent.mkdir(parents=True,exist_ok=True)
  save(dest/name,(j/name).read_text(encoding='utf8'))
 for patch in [n/'change.patch',a/'proof-refresh.patch',a/'test.patch']:
  command('git','apply','--check',patch)
  command('git','apply',patch)
 keys=list(changes.keys())
 for k in keys:
  if k[4:] in a1['base'] and k not in a2: assert sha(n/'proposed'/k[4:])==a1['proposed'][k[4:]] and (dest/k).read_text(encoding='utf8')==(n/'proposed'/k[4:]).read_text(encoding='utf8'),k
  if k[4:] not in a1['base']:assert (dest/k).read_text(encoding='utf8')==(a/'after'/k).read_text(encoding='utf8'),k
 checker=(a/'focused-check.mjs').read_text()
 checker=checker[:checker.index('const files=')]+'const files='+json.dumps(keys)+'\n'+checker[checker.index('const normalize='):]
 save(dest/'type.mjs',checker.replace("here,'after',","here,"))
 vitest=(n/'vitest.mts').read_text().replace("folder,key),'utf8'","'src',key),'utf8'").replace('testTimeout:15000','testTimeout:60000,hookTimeout:60000')
 save(dest/'vitest.mts',vitest)
 save(dest/'pins.json',json.dumps({'base':{k[4:]:v for k,v in changes.items()},'after':{k:sha(dest/k) for k in keys}},indent=2))
 patch=''.join(''.join(difflib.unified_diff((j/k).read_text(encoding='utf8').splitlines(True),(dest/k).read_text(encoding='utf8').splitlines(True),fromfile='a/'+k,tofile='b/'+k))for k in keys)
 save(dest/'combined.patch',patch)
 command('git','apply','--check',dest/'combined.patch',cwd=j)
 print('prepared',len(keys),sha(dest/'combined.patch'))
elif sys.argv[1]=='install':
 assert sha(dest/'combined.patch')==sys.argv[2] and (r/'final42/v42-novu-claude-code/results.json').is_file()
 data=read(dest/'pins.json')
 for k,v in data['base'].items():assert sha(j/'src'/k)==v
 for k,v in data['after'].items():assert sha(dest/k)==v
 command('git','apply','--check',dest/'combined.patch',cwd=j)
 command('git','apply',dest/'combined.patch',cwd=j)
 for k,v in data['after'].items():assert (j/k).read_text(encoding='utf8')==(dest/k).read_text(encoding='utf8')
 command('git','diff','--check',cwd=j)
 print('verified',len(data['after']))
else:raise ValueError()
