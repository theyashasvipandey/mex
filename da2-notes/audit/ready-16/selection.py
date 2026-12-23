from pathlib import Path as P
import subprocess,zipfile,hashlib,difflib,json,sys
r=P(__file__).resolve().parent;j=r.parents[1]/'join';n=r.parent/'night-16'
def sha(b):return hashlib.sha256(b).hexdigest()
def load(f):return json.loads(f.read_bytes())
def git(*args):return subprocess.check_output(['git',*args],cwd=j)
def norm(b):return b.decode().replace('\r\n','\n')
ug=r/'candidate'
areas=['src/learn-deeper/'+k+'.ts'for k in ['pipeline','plan','trial-settings','offer','__tests__/offer.test','scope-review','__tests__/scope-review.test','__tests__/scope-pipeline.test']]
areas+=['src/cli.ts','test/learning-config-cli.test.ts','test/__snapshots__/help.test.ts.snap']
jobs=[r/'final42'/('v42-'+repo+'-claude-code') for repo in ['hono','novu']]
assert all(load(job/'results.json')['state']=='done with gaps'for job in jobs)
assert sha((n/'reviewed-source.zip').read_bytes())=='e030ca65148075568be1ea2303994ba072e7b10c0bcfd9e4082deb45ce3a56f7'
z=zipfile.ZipFile(n/'reviewed-source.zip')
assert git('rev-parse','HEAD').decode().strip()==load(n/'reviewed-source.json')['head']
offer='src/learn-deeper/offer.ts';test='src/learn-deeper/__tests__/offer.test.ts'
def diff(k,b,a):
 return ''.join(difflib.unified_diff(b.splitlines(True),a.splitlines(True),fromfile='a/'+k if b else '/dev/null',tofile='b/'+k if a else '/dev/null'))
if sys.argv[1]=='prepare':
 loaded=load(jobs[0]/'product.json')['loaded']
 assert len(loaded)==267 and loaded==load(jobs[1]/'product.json')['loaded']
 for k,v in loaded.items():assert sha((j/'src'/k).read_bytes())==v,k
 for k,v in load(ug/'pins.json')['base'].items():assert sha((j/'src'/k).read_bytes())==v,k
 for k,v in load(ug/'pins.json')['after'].items():assert sha((ug/k).read_bytes())==v,k
 if not (r/'v42-measured.zip').exists():
  with zipfile.ZipFile(r/'v42-measured.zip','x',zipfile.ZIP_DEFLATED)as archive:
   for k in sorted(set(areas+['src/'+v for v in loaded])):archive.write(j/k,k)
 with zipfile.ZipFile(r/'v42-measured.zip')as check:
  for k in check.namelist():assert check.read(k)==(j/k).read_bytes()
 old={};trial={};new={};files={}
 for k in areas:
  raw=(j/k).read_bytes()
  files[k]=sha(raw)
  old[k]=norm(raw)
  if k in z.namelist():original=z.read(k)
  elif 'scope-' in k:original=b''
  else:original=git('show','HEAD:'+k)
  new[k]=norm(original)
  if k not in (offer,'src/learn-deeper/pipeline.ts') and new[k] and k!=test:
   assert 'scopeReview' in old[k] and 'scopeReview' not in new[k] and 0<len(old[k])-len(new[k])<270,k
  trial[k]=norm((ug/k).read_bytes())if (ug/k).exists()else old[k]
 text=new[offer]
 for a,b in [('import { recentReservation }','import { recentInput, recentReservation }')]:
  assert a in text;text=text.replace(a,b)
 previous=old[offer].splitlines(True)
 text=text.replace(previous[500],previous[499]+previous[500],1) if text.count(previous[500])==1 else text
 assert 'let preview: HarvestCapture' in text
 key=''.join(previous[569:571])
 assert text.count(key)==1 and 'preview = capture;' in previous[571]
 text=text.replace(key,key+previous[571])
 text=text[:text.index('    // Reprice the preview when')] + old[offer][old[offer].index('    // Changing runners must'):old[offer].index('    const pulls = snapshot?.listed')] + text[text.index('    const pulls = snapshot?.listed'):]
 new[offer]=text
 mark='it("hands a long read to the analysis:'
 assert new[test].count(mark)==1
 new[test]=new[test].replace(mark,(r/'switch-test.txt').read_text()+mark)
 assert len(new['src/learn-deeper/pipeline.ts'])>95000
 for name,source,target in [('shipping-delta.patch',old,new),('v42-hardening.patch',new,trial)]:
  data=''.join(diff(k,source[k],target[k])for k in areas)
  f=r/name
  if f.exists():assert f.read_text()==data
  else:f.write_text(data,encoding='utf8',newline='\n')
 git('apply','--check',str(r/'shipping-delta.patch'))
 jobspec={'current':files,'shipping':{k:sha(v.encode())for k,v in new.items()},'experiment':sha((r/'v42-measured.zip').read_bytes()),'delta':sha((r/'shipping-delta.patch').read_bytes()),'hardening':sha((r/'v42-hardening.patch').read_bytes())}
 (r/'selection.json').write_text(json.dumps(jobspec,indent=2))
 print(jobspec['delta'],jobspec['experiment'])
 print(diff(offer,norm(git('show','HEAD:'+offer)),new[offer]))
elif sys.argv[1]=='apply':
 data=load(r/'selection.json')
 assert sha((r/'shipping-delta.patch').read_bytes())==data['delta']==sys.argv[2]
 assert sha((r/'v42-measured.zip').read_bytes())==data['experiment']
 for k,v in data['current'].items():assert sha((j/k).read_bytes())==v,k
 git('apply','--check',str(r/'shipping-delta.patch'))
 git('apply',str(r/'shipping-delta.patch'))
 for k,v in data['shipping'].items():
  value=norm((j/k).read_bytes()) if (j/k).exists() else ''
  assert sha(value.encode())==v,k
 for patch in ['proof-refresh.patch','test.patch']:
  git('apply','--check',str(r/'proof-fix'/patch))
  git('apply',str(r/'proof-fix'/patch))
 git('diff','--check')
 print('Release files verified with archive and both proof changes')
