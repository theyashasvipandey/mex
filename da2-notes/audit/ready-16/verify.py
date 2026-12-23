"""Offline release check. Do not use Python -O."""
from pathlib import Path
import hashlib,subprocess,json,zipfile,sys,re,collections,os
assert __debug__ and sys.argv[1:] in (['source'],['seal'],['verify'])
r=Path(__file__).resolve().parent
assert r==Path('C:/mex-test-tmp/da2/audit/ready-16')
j=r.parents[1]/'join'
n=r.parent/'night-16'
def git(*a):return subprocess.check_output(['git',*a],cwd=j,stderr=subprocess.PIPE)
def load(p):return json.loads(p.read_bytes())
def sha(f):
 with f.open('rb')as z:return hashlib.file_digest(z,'sha256').hexdigest()
def checked(p):
 assert p.is_file() and p.resolve()==p
 return sha(p)
def freeze(p,data):
 raw=(json.dumps(data,indent=2,ensure_ascii=False)+'\n').encode()
 if p.exists():assert p.read_bytes()==raw,p
 else:
  assert sys.argv[1]!='verify'
  with p.open('xb')as t:t.write(raw)
def run(k):
 subprocess.run([sys.executable,'-B',str(r/k)],cwd=(r/k).parent,check=True,stdout=subprocess.PIPE)
base=load(n/'reviewed-source.json')
assert sha(n/'reviewed-source.zip')=='e030ca65148075568be1ea2303994ba072e7b10c0bcfd9e4082deb45ce3a56f7'
assert sha(n/'evidence.json')=='eb8c06e4ad72b10f83f270d0c53abe3ea440b697621e86ed0d9a2e27624ac2ed'
assert base['head']==git('rev-parse','HEAD').decode().strip()and base['branch']==git('branch','--show-current').decode().strip()
git('diff','--check')
assert not git('diff','--cached','--name-only')
entries=set(git('diff','--name-only','-z','HEAD').decode().split('\0'))|set(git('ls-files','-o','--exclude-standard','-z').decode().split('\0'))
entries.discard('')
binfile='native/bin/mex-hook.exe'
if binfile in entries:
 assert sha(j/binfile)=='b0d4ef18ab4861ff73c2e4a649e7c4f012dd461038098e2ada3b78a665ca5c9f'
 entries.remove(binfile)
assert not set(base['files'])-entries
paths={}
for name in sorted(entries):
 assert re.fullmatch(r'(native/.*\.go|src/.*\.ts|docs/design/learn-deeper\.md|test/.*(?:\.ts|\.ts\.snap))',name) and '..'not in name.split('/'),name
 paths[name]=checked(j/name)
diff=[name for name,digest in paths.items()if base['files'].get(name)!=digest]
src=r/'release-source.zip'
if not src.exists():
 assert sys.argv[1]=='source'
 with zipfile.ZipFile(src,'x',zipfile.ZIP_DEFLATED)as z:
  for name in paths:z.write(j/name,name)
with zipfile.ZipFile(src)as z:
 assert list(paths)==z.namelist()
 for name,digest in paths.items():assert hashlib.sha256(z.read(name)).hexdigest()==digest,name
freeze(r/'release-source.json',dict(head=base['head'],branch=base['branch'],files=paths,delta=diff,sha256=sha(src),prior=sha(n/'reviewed-source.zip')))
print('Source archive verified',len(paths),'paths over base,',len(diff),'different from the previous local archive')
if sys.argv[1]=='source':sys.exit()
assert not (j/binfile).exists()
run('observed.py');run('advice.py');run('criteria/measure.py')
assert sha(r/'v42-measured.zip')==load(r/'selection.json')['experiment']
assert sha(r/'rc8.exe')==sha(r/'preview8.exe')
with zipfile.ZipFile(r/'v42-measured.zip')as z:
 for name,digest in load(r/'final42/v42-novu-claude-code/product.json')['loaded'].items():
  assert hashlib.sha256(z.read('src/'+name)).hexdigest()==digest,name
def vitest(f):
 s=f.read_text(encoding='utf8',errors='replace')
 def summary(key):
  line=re.findall('^ +'+key+r'  (.*)$',s,re.M)[-1]
  counts={t:int(n) for n,t in re.findall(r'(\d+) (failed|passed|skipped|todo)',line)}
  count=int(re.search(r'\((\d+)\)',line)[1])
  assert sum(counts.values())==count,(line,counts)
  return dict(total=count,**counts)
 files=sorted(set(re.findall(r'^ [^ ] (.+?\.(?:test|spec)\.[cm]?[jt]sx?) (?:>|\()',s,re.M)))
 return {'files':summary('Test Files'),'tests':summary('Tests'),'seen':files}
parts=[json.loads(q) for q in (r/'windows/parts.jsonl').read_text(encoding='utf-8-sig').splitlines()]
assert sorted(q['part']for q in parts)==list(range(1,13))
summary={'files':collections.Counter(),'tests':collections.Counter()};seen=set()
for part in parts:
 name=r/f"windows/part-{part['part']}.log"
 assert sha(name)==part['sha'].lower()
 hit=vitest(name)
 for kind in summary:summary[kind].update(hit[kind])
 assert not seen.intersection(hit['seen'])
 for p in hit['seen']:
  assert int.from_bytes(hashlib.sha256(p.encode()).digest()[:4],'big')%12+1==part['part'],p
 seen.update(hit['seen'])
 part.update(hit)
inventory=(r/'windows/list.log').read_text(encoding='utf-8-sig').splitlines()
assert len(inventory)==len(set(inventory))==summary['files']['total']
expected=set(inventory)
assert seen<=expected
for part in parts:
 group={p for p in expected if int.from_bytes(hashlib.sha256(p.encode()).digest()[:4],'big')%12+1==part['part']}
 assert len(group)==part['files']['total'] and set(part['seen'])<=group
 part['noCaseLines']=sorted(group-set(part['seen']))
 assert bool(part['code'])==bool(part['tests'].get('failed',0) or part['files'].get('failed',0)),part['part']
print('Inventory',len(expected),'test files,',len(expected-seen),'without individual case lines')
assert len(seen)==663 and summary['files']['failed']==1
assert [p['part']for p in parts if p['code']]==[7]
primary='\n'.join((r/f"windows/part-{k}.log").read_text(encoding='utf8')for k in range(1,13))
assert re.findall('^ FAIL +([^ ]+)',primary,re.M)==['test/setup-terminal-conpty.test.ts']
assert primary.count('↓ test/setup-terminal-conpty.test.ts')==9 and primary.count('✓ test/setup-terminal-conpty.test.ts')==0
assert len(re.findall(r'^ ✓ ',primary,re.M))==summary['tests']['passed']
learn=re.findall(r'^ ([✓↓×]) (src/learn-deeper/[^ ]+\.test\.ts) >',primary,re.M)
assert len(learn)==993 and all(k=='✓' for k,p in learn) and len({p for k,p in learn})==73
recheck=vitest(r/'windows/conpty-built.log')
assert recheck['seen']==['test/setup-terminal-conpty.test.ts'] and recheck['tests']==dict(total=9,passed=9)
adjusted={k:dict(v)for k,v in summary.items()}
adjusted['files'].update(passed=summary['files']['passed']+1,failed=0)
adjusted['tests'].update(passed=summary['tests']['passed']+9,skipped=summary['tests']['skipped']-9)
assert adjusted['tests']==dict(total=9161,passed=9088,skipped=73)
print('Accounting for the one recovered console suite',adjusted)
freeze(r/'windows/report.json',{'afterConsoleRerun':adjusted,'totals':summary,'uniquePathsParsed':len(seen),'parts':parts})
print('Windows',summary,len(seen),'unique file paths')
gates=load(r/'gates8.json')
assert gates['commit']==base['head']and gates['dirty'] and gates['release']=='final'
print('Gate statuses',[(t['id'],t['status']) for t in gates['gates']])
selected=['release-source.json','release-source.zip','REPORT.md','LAUNCH.md','verify.py','observed.py','observed.json','advice.py','advice-panel/measured.json',
 'gates8.json','gates8.log','graph8-binaries.txt','gate-tests8.log','node-rc8.log','types-rc8.log','package8.log','windows/report.json','windows/parts.jsonl',
 'windows8.ps1','selection.json','experiment-from-release.patch','v42-measured.zip','v42-prompt-cache.test.ts','shipping-delta.patch','rc7.exe','rc8.exe',
 'criteria/CROSSWALK.md','criteria/measure.py','criteria/measurements.json','retro/METHOD.md','retro/score.json','retro/quality.json','proof-fix/REPORT.md',
 'proof-fix/test.patch','proof-fix/proof-refresh.patch','proof-fix/after.json','candidate/tests.log','candidate/combined.patch','candidate/types.log','switch8.log',
 'rc7-replay/report.json','rc7-replay/metrics.json','rc8-replay/readback.json','rc8-replay/crosswalk.json','pressure8/comparison.json','pressure8/README.md',
 'competitor/blind.json','competitor/mapping.json','competitor/README.md','competitor/summary.json','quiet7/summary.json','linux7/time.log','linux7/levels.log','linux7/scopes.log',
 'narrow-hono/scored.json','narrow-novu/scored.json','latency/README.md','official.log','official-summary.jsonl','replay7.log','replay7-summary.jsonl','final42/manual-audit.json',
 'final42/manual-client.mjs','final42/manual-resume.py','final42/novu-run.log','final42/novu-resume.log','final42/score-with-missing.mjs','final42/novu-score.log',
 'advice-panel/plan.json','advice-panel/answers.json','advice-panel/supplemented.json','advice-panel/missing-only.json','missing-only.mjs','blind-exact.mjs',
 'suite-go.log','stop7.log','rc8-focus.log','official.mjs','graph-binaries.txt','additional42/OPEN-SANDBOX-GRADING.md','additional42/opensandbox-public-provenance.json']
for folder in ('final42','grading41','additional42','full','advice-panel','narrow-hono','narrow-novu','windows','rc8-replay','pressure8','retro','inspect8'):
 for pattern in ('*.mjs','*.py','*.md','*.log','*/results.json','*/product.json','*/plan.json','*/*-scores.json','*/runs/*/receipt.json','runs/*/receipt.json','*.json'):
  selected.extend(p.relative_to(r).as_posix() for p in (r/folder).glob(pattern)if p.is_file())
selected.extend(f.name for f in r.glob('*8*.log'))
assert (r/'idle8.log').read_text().count('strict rule passed=false')==6
run('runtime.py')
selected.extend(['ci8.exe','runtime.py','runtime.json','click-deps.py','go8.json','diag.mjs','quiet8/summary.json','quiet8/trace.jsonl','linux8/time.log','linux8/levels.log','linux8/scopes.log','linux8/linux.py','linux8/mex-hook','linux8/bare/main.go','linux8/floor'])
for folder in ('click-check','sql-check','otel-check','grpc-check'):
 for p in (r/folder).rglob('*'):
  if 'packages' not in p.relative_to(r/folder).parts and p.is_file():selected.append(p.relative_to(r).as_posix())
selected.extend(['hub8.json','conpty/install.log','conpty/package-lock.json','conpty/package.json','linux8/entries.test','linux8/selector.test','linux8/hook-linux.test','linux8/check-linux.test','METHOD.md','FIXED.md','v42-hardening.patch'])
assert sha(r/'ci8.exe')=='b0d4ef18ab4861ff73c2e4a649e7c4f012dd461038098e2ada3b78a665ca5c9f'
assert (r/'linux8/time.log').read_text().count('strict mode passed')==6
for name in ['levels','scopes','time']:
 assert (r/('linux8/'+name+'.log')).read_text().strip().endswith('PASS')
go=json.loads((r/'go8.json').read_text(encoding='utf-8-sig'))
assert go['test']==go['vet']==0
assert len(re.findall(r'^ok\s+', (r/'behavior8.log').read_text(),re.M))==38
assert load(r/'conpty/package-lock.json')['packages']['node_modules/node-pty']['version']=='1.1.0'
initial=(r/'windows/part-7.log').read_text(encoding='utf8')
assert 'Windows CI requires ConPTY coverage' in initial and initial.count('↓ test/setup-terminal-conpty.test.ts')==9
assert vitest(r/'windows/conpty.log')['tests']==dict(total=9,failed=2,passed=7)
rerun=vitest(r/'windows/conpty-built.log')
assert rerun['tests']==dict(total=9,passed=9) and rerun['seen']==['test/setup-terminal-conpty.test.ts']
assert vitest(r/'web8.log')['tests']==dict(total=479,passed=479)
def measure(rows):
 assert len(rows)==198
 pairs=[(q,next(t for t in rows if t['role']=='repeat' and t['sid']==q['sid']))for q in rows if q['role']=='first']
 assert len(pairs)==len({v['sid']for v,w in pairs})==36
 assert all(v['receipts']==int(v['hit']) and w['receipts']==int(v['hit'])+int(w['hit'])<=1 for v,w in pairs)
 return dict(first=sum(v['hit']for v,w in pairs),eventual=sum(v['hit']or w['hit']for v,w in pairs),errors=sum(bool(row['errors'])for row in rows),byDelay={k:sum(v['hit']for v,w in pairs if v['delay']==k)for k in (0,85,380)})

lock=load(r/'quiet8/summary.json')
assert lock['pin']==sha(r/'rc8.exe') and lock['script']==sha(r/'diag.mjs')
assert lock['all']==[json.loads(l) for l in (r/'quiet8/trace.jsonl').read_text().splitlines()]
print('Lock diagnostic',measure(lock['all']))
freeze(r/'release-evidence.json',{'files':{name:checked(r/name)for name in sorted(set(selected))}})
print('Verified',len(set(selected)),'private artifacts')
