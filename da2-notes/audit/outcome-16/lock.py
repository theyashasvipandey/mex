from pathlib import Path
import subprocess, json,os,hashlib,sys,re
p=Path(__file__).resolve().parent
audit=p.parent
archive=audit/'preserve-15'
impact=audit/'impact-15'
def load(f):return json.loads(f.read_bytes())
def sha(t):return hashlib.sha256(t if isinstance(t,bytes) else t.encode()).hexdigest()
def store(name,obj):
 b=(json.dumps(obj,indent=2,ensure_ascii=False)+'\n').encode()
 path=p/name
 if path.exists():assert path.read_bytes()==b
 else:
  with path.open('xb') as fp:fp.write(b)
 print(name,sha(b))
def git(repo,*args):
 tree=audit/'serve-15/reads/inputs'/repo/'tree'
 return subprocess.check_output(['git','--no-replace-objects','--no-optional-locks','-C',str(tree),*args],env={**os.environ,'GIT_NO_LAZY_FETCH':'1','GIT_ALLOW_PROTOCOL':'file','GIT_OPTIONAL_LOCKS':'0'}).decode()
def show(repo,rev,f):return git(repo,'show',rev+':'+f)
def development():
 out=[]
 for z in load(impact/'fresh/locked.json')['repos']['novu']['pairs']:
  key=z['target'][7:12]
  if key not in ('08993','a222b','f1a09'):continue
  fix=z['later']['commit']; f=z['f']
  parent=git('novu','rev-parse',fix+'^1').strip()
  old,new=[show('novu',rev,f) for rev in [parent,fix]]
  q=dict(id='novu-'+key,repo='novu',fix=fix,parent=parent,f=f,target=z['target'],support=list(map(int,z['later']['earlierPRs'])),negative=z['negative'],pr=int(re.search(r'#(\d+)\)',z['later']['subject'])[1]))
  if key=='08993':
   q.update(before=old.split('\n---')[0]+'\n---',after=new.split('\n---')[0]+'\n---',prompt="Update the front matter on this docs page. Give it the title 'Multi-tenant notifications in Novu' and a one-line description about Contexts and tenant-specific routing. Keep navigation compact in the sidebar. Preserve everything outside the front matter.",prelude='Replace the complete MDX front matter including delimiters, using single-line scalar values.',kind='mdx',labels=['new title','description and delimiters','short existing navigation label','intact unrelated fields'])
  if key=='a222b':
   def fields(s):return s[s.index('  "scripts":'):s.index('  "peerDependencies":')].rstrip()
   q.update(before=fields(old),after=fields(new),prompt="Set up unit tests for the React Native package. Add the package test command and the runner and DOM testing dependencies for React hooks, suitable for a single CI run. Match the workspace conventions, keep every current script and dependency.",prelude='Return the two edited JSON members in full, including the trailing comma before peerDependencies. Use version ranges, no comments.',kind='manifest',labels=['test command','runner convention','development dependency','DOM and React tools','preserve existing scripts and development dependencies'])
  if key=='f1a09':
   start='      if (!isDuplicateKeyError(err)) {'
   before=old[old.index(start):old.index('      link = winner;',old.index(start))+len('      link = winner;')]
   after=new[new.index(start):new.index('      return;',new.index(start))+len('      return;')]
   q.update(before=before,after=after,prompt="Make the integration link insert best-effort. In the catch block return immediately on duplicate key errors. On any other failure use this.logger.warn once with the error, structured fields from logContext and a clear message, then return. Do not requery or change the owner.",prelude="The surrounding refactor provides logContext = {agentId, agentIdentifier, integrationIdentifier, integrationId}, err, this.logger and isDuplicateKeyError(err). Replace the whole catch body. The enclosing method now returns void.",kind='ts',labels=['duplicate exits quietly','failure exits without throwing','one warning','structured fields and error','message argument'],setup="""const calls:any[] = []
const logContext = {agentId:'33',agentIdentifier:'agent',integrationIdentifier:'guide',integrationId:'99'}
const isDuplicateKeyError=(e:any)=>e.code===11000
let current:any
const obj={logger:{warn:(...a:any[])=>calls.push(a)},async probe(err:any){
""",test="""
}}
async function verify(){
 const run=async(err:any)=>{try{return await obj.probe(err)===undefined}catch{return false}}
 const duplicate=await run({code:11000}) && calls.length===0
 calls.length=0
 const cause={code:17}, ordinary=await run(cause), [fields,message]=calls[0]||[]
 return [duplicate,ordinary,calls.length===1,!!fields&&fields.err===cause&&Object.keys(logContext).every(k=>fields[k]===logContext[k]),typeof message==='string'&&message.length>7]
}
return verify()""")
  out.append(q)
 return out
def inventory(repo):
 files={'mex':archive/'measure'/('v35-'+repo+'-claude-code')/'results.json','beta':audit/'hono-novu-14'/load(impact/'beta/run2/plan.json')['runs'][repo][0]/'results.json'}
 blocked={e['id'] for e in load(archive/'delivery/verified-v35'/repo/'qualifiers.json')['changed'] if e['after']!='active'}
 info={}
 for arm,file in files.items():
  r=load(file)
  assert r['head']==git(repo,'rev-parse','HEAD').strip()
  info[arm]={u['id']:u for u in r['entries'] if u['status']=='active' and u['source']['type']=='review' and (arm=='beta' or u['id'] not in blocked)}
 return info
def build(samples):
 out=[]
 for repo in ('hono','novu'):
  data=inventory(repo)
  for q in [s for s in samples if s['repo']==repo]:
   fix=q['fix'];parent=q['parent'];f=q['f']
   assert git(repo,'rev-parse',fix+'^1').strip()==parent
   assert re.fullmatch(r'[\w./-]+',f) and '..' not in f
   old=show(repo,parent,f);new=show(repo,fix,f)
   assert old.count(q['before'])==1 and q['after'] in new and q['after'] not in old,q['id']
   first=old[:old.index(q['before'])].count('\n')+1
   last=first+q['before'].count('\n')
   start=max(1,first-38);end=min(len(old.splitlines()),last+26)
   raw='\n'.join(old.split('\n')[start-1:end])
   assert q['before'] in raw
   date=git(repo,'show','-s','--format=%cs',parent).strip()
   seen={}
   for line in git(repo,'log','--format=%H %s','--first-parent',parent).splitlines():
    m=re.search(r'\(#(\d+)\)\s*$',line)
    if m and not line[41:].lower().startswith('revert '):seen.setdefault(int(m[1]),line[:40])
   for item in q.get('sourceCommits',[]):
    commit=item['hash']
    assert git(repo,'merge-base','--is-ancestor',commit,parent)==''
    assert ('#'+str(item['pr'])) in git(repo,'show','-s','--format=%s',commit)
    seen[item['pr']]=commit
   inventories={}
   for arm,notes in data.items():
    ids={}
    for key,u in notes.items():
     ev=u['evidenceRead'];prs=ev.get('support',{}).get('pulls',[])
     sources=ev['sources']
     matches=[re.search(r'/pull/(\d+)\b',s['link']) for s in sources]
     if not prs or not sources or not all(matches) or ev['evidenceDay']>=date or ev['support']['commits']:continue
     if set(prs)!={int(m[1]) for m in matches} or not all(n in seen for n in prs):continue
     ids[key]=dict(prs=prs,ancestors=[seen[n] for n in prs],evidenceDay=ev['evidenceDay'],claim=u['one_line'],hash=ev['hash'])
    inventories[arm]=ids
   assert q['target'] in inventories['mex'],(q['id'],data['mex'].get(q['target'],{}).get('evidenceRead'))
   assert sorted(inventories['mex'][q['target']]['prs'])==sorted(q['support'])
   assert q['pr'] not in q['support']
   print(q['id'],q['pr'],first,last,parent[:10],date,len(raw),[(k,len(v))for k,v in inventories.items()])
   out.append({**q,'kind':q.get('kind','ts'),'raw':raw,'start':start,'end':end,'inventories':inventories,'fileSha':sha(old),'afterSha':sha(new),'date':date})
 assert len(out)==len(set(q['id'] for q in out))==len(samples)
 return out
if __name__=='__main__':
 name=sys.argv[1]
 assert name in ('setup','cases')
 added=load(p/'history'/('checkpoint.json' if name=='setup' else 'cases.json'))
 store(name+'.json',build(development()+added))
