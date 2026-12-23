import pathlib,hashlib
p=pathlib.Path
def digest(f):return hashlib.sha256(f.read_bytes()).hexdigest()
x=p('full')
for original,new,pairs in [
 ('learn.mjs','learner40.mjs',[('initialState().version,39','initialState().version,40')]),
 ('run.py','run40.py',[('learn-hook.exe','rc4.exe'),('learn.mjs','learner40.mjs'),("'run.py'","'run40.py'"),("default='new'","default='v40'"),("tag,name=args.tag,args.name","tag,name=args.tag,args.name\nassert tag=='v40' and sha(base.parent/'rc4.exe')=='36bf340b7ba0869884b617dd4bec3e2365b4a1e7c4966c510fbde71c992bc607'")])]:
 text=(x/original).read_text(encoding='utf8')
 for old,replacement in pairs:
  assert old in text,old
  text=text.replace(old,replacement)
 with (x/new).open('x',encoding='utf8',newline='\n')as f:f.write(text)
 print(new,digest(x/new))
