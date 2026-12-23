from watch import *
from hashlib import sha256
digest=lambda obj:sha256(json.dumps(obj,sort_keys=True,ensure_ascii=False).encode()).hexdigest()
for d in sorted(root.glob('*-claude-code')):
 if d.name=='beta-hono-claude-code':continue
 db=dbopen(d)
 sets={}
 for row in db.execute("select key,value from settings where key glob 'learning.review-read.change.*'"):
    x=json.loads(row[1])['row']
    sets[x['number']]={'updated':json.loads(row[1])['updated'],'body':digest(x.get('body')),'title':digest(x.get('title')),'payload':digest(x),'counts':[len(x.get(k,{}).get('nodes') or []) if isinstance(x.get(k),dict) else 0 for k in ['reviews','reviewThreads','comments']]}
 name=d/'pr-sample.json'
 if len(sets)>0 and (not name.exists() or len(sets)>len(json.loads(name.read_text()))):name.write_text(json.dumps(sets))
 print(d.name,len(sets))
 db.close()
for repo in ('hono','novu'):
 ds=[d/'pr-sample.json' for d in sorted(root.glob('*-'+repo+'-claude-code')) if (d/'pr-sample.json').exists() and d.name!='beta-hono-claude-code']
 if len(ds)==2:
    a,b=[json.loads(x.read_text()) for x in ds];both=set(a)&set(b)
    print(repo,len(a),len(b),len(both),{k:sum(a[id][k]==b[id][k] for id in both) for k in ['title','body','updated','counts','payload']})
