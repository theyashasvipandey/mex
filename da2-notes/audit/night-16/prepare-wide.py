import pathlib,json,hashlib
p=pathlib.Path
d=lambda f:hashlib.sha256(p(f).read_bytes()).hexdigest()
def write(name,b):
 with p(name).open('x',encoding='utf8',newline='\n')as f:f.write(b)
def read(name):return p(name).read_text(encoding='utf8')
def convert(filename,subs):
 t=read(filename)
 for a,b in subs:
  assert a in t,(filename,a)
  t=t.replace(a,b)
 return t
cases='extension/cases.json'
g='extension/grade.py'
locked='extension/locked.json'
lock=json.loads(p(locked).read_bytes())
for f,h in lock['sources'].items():
 assert d('extension/'+f)==h
for q in json.loads(p(cases).read_bytes()):
 path='inventory-'+q['repo']+'.json'
 assert d('extension/'+path)==d('holdout/'+path)
common=[('holdout/','extension/'),('708d1df6dd9cdd419cd6d8bb492a682dd64503f9d3dddc71363f69396773c0f0',d(cases))]
jobs=[('client.mjs','client-wide.mjs'),('workshop2.mjs','workshop-wide.mjs')]
idfix=[('^h0[1-6]$','^h(?:0[7-9]|1[0-9])$')]
for a,b in jobs:
 opts=common+idfix+([('c38f590eb4a6bd8436986541f7d64fb2dc616313733157d0ea649c89d322ccf4',d(g))] if a.startswith('workshop')else jobs+[("'delivery','reference','beta2'","'expanded','expansion-reference','expansion-beta'")])
 write(b,convert(a,opts))
assert p('stage-wide.mjs').read_text()==convert('stage.mjs',[("'stage.mjs'","'stage-wide.mjs'"),("path.resolve(tag)","path.resolve('wave2',tag)"),("m='holdout/","m='extension/")])
write('exposure-wide.mjs',convert('exposure.mjs',common+[("'exposure.mjs'","'exposure-wide.mjs'"),("path.resolve(({h01:'click1',h02:'sql1',h03:'sql2',h04:'otel1',h05:'otel2',h06:'otel3'})[id])","path.resolve('wave2',id)")]))
write('grade-wide.py',convert('rescore.py',[('holdout/','extension/'),('c55af67e3aa6783aebfaa36991741f65e8e4aa0d2361051f62a963cc86d542d1',d(locked)),('rescore.py','grade-wide.py'),('confirm.mjs','wide.mjs'),("plans=['rep']+sys.argv[1:]","plans=['wide']"),("assert plans in (['rep'],['rep','refrep'])","assert len(sys.argv)==1"),('assert len(a)==12','assert len(a)==2*len(cases)'),("'/96'","'/'+str(sum(len(q['labels']) for q in cases)*2)")]+jobs))
assert p('wave2').is_dir()
write('wave2/pins.json',json.dumps({f:d(f) for f in [cases,g,locked,'stage-wide.mjs','exposure-wide.mjs','client-wide.mjs','workshop-wide.mjs','grade-wide.py','wide.mjs','EXPANSION.md']},indent=2))
print('wave2 pins',d('wave2/pins.json'))
