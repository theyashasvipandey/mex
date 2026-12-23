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
write('stage-wide.mjs',convert('stage.mjs',[("'stage.mjs'","'stage-wide.mjs'"),("path.resolve(tag)","path.resolve('wave2',tag)"),("m='holdout/","m='extension/")]))
p('wave2').mkdir()
tasks=json.loads(p('extension/draft.json').read_bytes())
for q in tasks:
 assert q["id"].startswith("h") and q['id'][1:].isdigit()
 path='inventory-'+q['repo']+'.json'
 assert d('extension/'+path)==d('holdout/'+path)
print([(q['id'],q['repo'],q['parent'][:8]) for q in tasks])
