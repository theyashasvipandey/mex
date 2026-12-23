from pathlib import Path as P
import hashlib,re,json
n=P(__file__).resolve().parent
def digest(f):return hashlib.sha256((n/f).read_bytes()).hexdigest()
def load(f):return json.loads((n/f).read_bytes())
def sha(data):
 b=json.dumps(data,ensure_ascii=False,separators=(',',':')).encode()
 return hashlib.sha256(b).hexdigest()
def write(f,v):
 b=(json.dumps(v,ensure_ascii=False,indent=2)+'\n').encode()
 if (n/f).exists():assert (n/f).read_bytes()==b
 else:
  with (n/f).open('xb')as a:a.write(b)
assert __debug__
assert digest('patch5.json')=='b404849a24a9c910815ff8e5c9c31add93716fb1587f9d6b382ec5d05f8dca40'
assert digest('rc6.exe')=='f96df8228fec88b09fc9ba7dc083f05406c21d35e282abd7bc4da13329eb69b9'
cases={q['id']:q for cohort in ('holdout','extension') for q in load(cohort+'/cases.json')}
plans=load('patch5.json')['rows']; changes=[];fin=[]
for r in plans:
 q=cases[r['id']]
 tag=r['mode'].replace('rc5-','rc6-')
 host='claude-code' if r['host']=='claude' else 'codex'
 z,=[v for v in load(tag+'/results.json') if v['role']=='prompt' and v['id']==r['id'] and v['host']==host]
 assert not z['unrecorded']
 lines=[re.sub(r'( *\([^()]*\))+$','',l).strip()for l in z['body']]
 assert all('mx_deep'not in l for l in lines)
 sig=sha(lines)
 prompt=sha(dict(task=q['prompt'],path=q['f'],context=q['prelude'],startLine=q['start'],source=q['raw'],replace=q['before'],advisory=lines))
 data={**r,'mode':tag}
 if prompt!=r['prompt']:
  assert (r['id'],r['host'],r['cohort'])==('h12','codex','additional') and not lines
  plain,=[t for t in load('sessions/balanced-codex.json')['rows'] if t['id']==r['id'] and t['arm']=='plain']
  assert not plain['match'] and plain['prompt']==prompt and plain['signature']==sig
  rec=load('sessions/'+plain['tag']+'/receipt.json')
  assert rec['ok'] and rec['prompt']==prompt and rec['host']=='codex' and rec['id']==r['id']
  data.update(signature=sig,prompt=prompt,tag=plain['tag'],reuse=True)
  changes.append([r['tag'],plain['tag']])
 else:assert sig==r['signature']
 fin.append(data)
assert len(changes)==1 and len(fin)==38
write('inputs6.json',dict(script=digest('inputs6.py'),rows=fin,changes=changes))
print(len(fin),'compared, changed',changes,'no added sessions')
