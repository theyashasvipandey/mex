from watch import *
import subprocess, re, collections, sys
from collections import Counter
ds=sorted([d for d in root.glob('*-claude-code') if d.name!='beta-hono-claude-code'],key=lambda d:('novu' in d.name,'candidate' in d.name))
def date(x):return datetime.datetime.fromisoformat(x.replace('Z','+00:00'))
def export(d,partial=False):
  rev,repo=d.name.split('-')[-4:-2]
  db=dbopen(d);q=db.execute
  q('begin')
  j=dict(q('select * from jobs').fetchone());p=json.loads(j['params']);c=json.loads(j['checkpoint']);v=c.get('v2',{})
  def first(s):
    r=q("select value from settings where key like ? limit 1",(s,)).fetchone()
    return json.loads(r[0]) if r else None
  review=first("learning.deep.review.%") or []
  notes={r[0].split('.')[-1]:json.loads(r[1]) for r in q("select key,value from settings where key like 'learning.deep.note.%'")}
  obs=[dict(json.loads(r[1]),norm_id=r[0]) for r in q("select norm_id,payload from learning_observations where forgotten=0")]
  calls=[dict(r) for r in q("select c.id,c.model,c.input,c.output,c.cache_write,c.cache_read,c.estimated,b.pricing,b.admitted_at,b.finished_at,c.ts,c.purpose,b.charged_units from model_calls c join model_batches b on b.id=c.batch_id order by c.id")]
  batches=[dict(r) for r in q("select id,state,requested_model,created_at,finished_at,pricing,charged_units from model_batches order by id")]
  summary=q("select summary from job_results order by batch desc limit 1").fetchone()
  db.close()
  stats={}
  kt=['input','cache_write','cache_read','output']
  for row in calls:
    mod=row["model"]; assert mod in ['claude-haiku-5-5','claude-opus-5-5']
    weights=[4000,8000,200,20000] if 'opus' in mod else ([500,1000,50,2500] if sum(row[k] for k in kt[:3])>100000 else [100,200,10,500])
    row.update(tokens=sum(row[k] for k in kt),dollars=sum(row[k]*w for k,w in zip(kt,weights))/1e9,calls=1)
    row['stage']=json.loads(row.pop('pricing') or '{}').get('stage','unspecified')
    for key in ('total',mod,row['purpose']):
        r=stats.setdefault(key,Counter())
        r.update({k:row[k] for k in kt+['calls','tokens','dollars','estimated']})
  def log(name):return (d/(name+'.log')).read_text(encoding='utf-8-sig')
  def queue(name):return int(re.search(r'BENCH queue (\d+)',log(name))[1])
  def elapsed(name):return int(re.findall(r'BENCH state (\d+)',log(name))[-1])-queue(name)
  def times(name):return [date(s) for s in re.findall(r'^(?:Start.*? at |End \d+ )(\S+)',log(name),re.M)]
  prep='continue' if (d/'continue.log').exists() else 'measure'
  preview=times('preview')
  secs=dict(cold=round((preview[1]-preview[0]).total_seconds(),1),offer=queue('measure'),prep=elapsed(prep),live=elapsed('live'),interrupt=round((times('live')[0]-times(prep)[1]).total_seconds(),1))
  secs['worker']=secs['prep']+secs['live']
  if prep!='measure':secs['interrupt']+=round((times(prep)[0]-times('measure')[1]).total_seconds(),1)
  last='live'
  secs['planwait']=0
  for f in sorted(d.glob('reset*.log')):
    name=f.stem
    secs['planwait']+=round((times(name)[0]-times(last)[1]).total_seconds(),1)
    secs[name]=elapsed(name)
    secs['worker']+=secs[name]
    last=name
  secs['wall']=round((times(last)[-1]-times('measure')[0]).total_seconds(),1)
  def parse(file):
    return json.loads(subprocess.check_output(['node','-e',"""const fs=require('fs'),path=require('path'),yaml=require('./candidate/node_modules/yaml'),b=process.argv[1];console.log(JSON.stringify(fs.readdirSync(b,{recursive:true}).filter(f=>/mx_[^/\\\\]+\\.md$/.test(f)).map(f=>{const [,y,...body]=fs.readFileSync(path.join(b,f),'utf8').split(/^---\\s*$/m);return {...yaml.parse(y).mex,body:body.join('---').trim(),relative:f}})))""",file],cwd=root,encoding='utf-8'))
  entries=parse(d/'home/.mex/projects')
  for x in entries:
    x['evidenceRead']=notes.get(x['id'],{})
    x['review']=next((y for y in review if y['entryId']==x['id']),{})
    x['observations']=[{'quote':r['quote'],'ref':r['source']['id']} for r in obs if r['norm_id']==x['id']]
  screen=sum(json.loads((d/'screenlocal.json').read_text()),[])
  samples=json.loads((d/'pr-sample.json').read_text())
  out=dict(name=d.name,rev=rev,repo=repo,head=p['head'],since=p['since'],until=p['until'],state=j['state'],reason=j['reason'],progress=j['progress'],seconds=secs,failures=j['failures'],counts=v.get('counts'),phase=v.get('phase'),estimate=p['estimate'],limit=p['ceiling'],jobTokens=j['tokens_used'],stats=stats,calls=calls,batches=batches,observationCount=len(obs),linked=sum(bool(r['norm_id']) for r in obs),human=len(samples),sampleCounts=[sum(row['counts'][i] for row in samples.values()) for i in range(3)],census=p['harvest']['census'],sources=len(screen),outcome=c.get('outcome'),gaps=c.get('gaps'),summary=summary[0] if summary else None,review=review,entries=entries)
  print(d.name,j['state'],v.get('phase'),len(entries),len(review),len(calls),stats.get('total',{}).get('tokens'),round(stats.get('total',{}).get('dollars',0),4),secs)
  if not partial:assert j['state'] not in ['running','queued']
  (d/('snapshot.json' if partial else 'results.json')).write_text(json.dumps(out,indent=1))
  return out
if __name__=='__main__':
 for d in ds:
    if not any(a in ('hono','novu') for a in sys.argv) or any(a in d.name for a in sys.argv[1:] if a in ('hono','novu')):export(d,'-t' in sys.argv)
