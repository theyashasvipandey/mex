from pathlib import Path
import sqlite3,json,subprocess,hashlib
root=Path(__file__).resolve().parent
for name,size in [('hono',225),('novu',399),('insforge',235),('paparazzi',23)]:
 isdev=name in ('insforge','paparazzi')
 base=root.parent/'hono-novu-14'
 f=(root.parents[1]/'dev/homes'/name if isdev else base/('candidate-'+name+'-claude-code')/'home')/'.mex/record.db'
 wal=Path(str(f)+'-wal')
 assert not wal.exists() or wal.stat().st_size==0
 db=sqlite3.connect(f.as_uri()+'?mode=ro&immutable=1',uri=True)
 obs=[json.loads(v[0]) for v in db.execute('select payload from learning_observations where not forgotten order by at,id')]
 assert len(obs)==size
 tree=root.parents[1]/'dev/repos'/name if isdev else base/name
 head=subprocess.check_output(['git','rev-parse','HEAD'],cwd=tree).decode().strip()
 jobs=[json.loads(v[0]).get('head') for v in db.execute("select params from jobs where kind='learn-deeper'")]
 print(name,len(obs),head,jobs,flush=True)
 assert head in jobs
 file=root/(name+'-observations.json')
 text=json.dumps({'name':name,'head':head,'tree':str(tree),'obs':obs},ensure_ascii=False)
 if file.exists(): assert file.read_text(encoding='utf-8')==text
 else:
  with file.open('x',encoding='utf-8') as out:out.write(text)
