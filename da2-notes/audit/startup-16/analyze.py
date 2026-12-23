from build import *
import re,random,math
def read(p):return json.loads((B/p).read_bytes())
def median(xs):return statistics.median(xs)
r=read('handles/results.json')
assert len(r['rows'])==200
for tag,m in r['meta'].items():
 assert m['hash']==sha(B/(tag+'.exe'))
 assert sum(r['hits'][tag])==210
 assert len(r['writes'][tag]) in range(1,21)
assert r['meta']['pkg']['hash']!=r['meta']['once']['hash']
aa=read('compare/results.json')
assert aa['meta']['flag']['hash']==aa['meta']['pkg']['hash']==r['meta']['pkg']['hash']
rng=random.Random(482021)
def paired(R,a,b,mode):
 d=[row[a+'-'+mode]-row[b+'-'+mode] for row in R['rows']]
 ncol=len(R['rows'][0])
 blocks=[d[i:i+2*ncol] for i in range(0,len(d)-2*ncol+1,2*ncol)]
 boot=sorted(median(sum(rng.choices(blocks,k=len(blocks)),[])) for _ in range(2500))
 return [round(v,3) for v in [median(d),boot[62],boot[-63]]]
delta={a+'-'+b:{mode:paired(r,a,b,mode) for mode in ['off','on','version']} for a,b in [('real','beta'),('pkg','beta'),('once','pkg')]}
print('paired ms',delta)
for a,b in [('pkg','flag')]:
 print('identical binaries',a,b,{mode:round(aa['ms'][a+'-'+mode]['p95']-aa['ms'][b+'-'+mode]['p95'],3) for mode in ['off','on','version']})
lat={}
for name in ['before','after']:
 raw=(B/('bench-'+name+'.log')).read_text()
 lat[name]={}
 for bench in ['Read','Missing']:
  rows=re.findall(r'Benchmark'+bench+r'ControlFile-\d+\s+\d+\s+(\d+) ns/op\s+(\d+) B/op\s+(\d+) allocs/op',raw)
  assert len(rows)==5
  lat[name][bench]=[median(list(map(int,values))) for values in zip(*rows)]
 test=(B/('test-'+name+'.log')).read_text()
 assert '--- FAIL' not in test and '--- SKIP' not in test
 lat[name]['passed']=test.count('\n--- PASS:')
print('control bench',lat)
q=json.loads((RC.parent/'quiet8/summary.json').read_bytes())['all']
assert len(q)==198
locks={}
for host in ['claude-code','codex']:
 locks[host]={}
 for delay in [0,85,380]:
  x=[v for v in q if v['role']=='first' and v['host']==host and v['delay']==delay]
  assert len(x)==6
  vals={k:round(median([dict(v['trace'])[k] for v in x]),3) for k in ['hook-delivery','record-lock','hook-reply']}
  locks[host][str(delay)]=dict(hits=sum(bool(v['hit']) for v in x),n=len(x),ms=vals)
print('lock checks',locks)
evidence={name:sha(B/name) for name in ['handles/results.json','compare/results.json','bench-before.log','bench-after.log','test-before.log','test-after.log','timeit.py','build.py','pin.py','once.py','valid.json','test.py','source.json']}
out=dict(hashes=evidence,paired=delta,controls=lat,locks=locks)
if (B/'imports/results.json').exists():
 probe=read('imports/results.json')
 traces=read('imports/traces.json')
 profiles={}
 for tag,rows in traces.items():
  init=[{k:(float(v),int(b),int(n)) for k,v,b,n in re.findall(r'^init (\S+) @[\d.]+ ms, ([\d.]+) ms clock, (\d+) bytes, (\d+) allocs',r,re.M)} for r in rows]
  assert len(init)==6
  profiles[tag]=dict(pkgs=len(init[0]),bytes=median([sum(x[1] for x in r.values()) for r in init]),allocs=median([sum(x[2] for x in r.values()) for r in init]),net_ms=median([r.get('net',[0])[0] for r in init]))
 print('imports',profiles)
 out['imports']=profiles
 for name in ['imports/results.json','imports/traces.json','probes.py']:evidence[name]=sha(B/name)
save('summary.json',out)

