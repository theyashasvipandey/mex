import pathlib as lib,difflib,zipfile,json,hashlib,subprocess
P=lib.Path;r=P(__file__).resolve().parent;j=r.parents[1]/'join'
z=zipfile.ZipFile(r.parent/'night-16'/'reviewed-source.zip')
measured=zipfile.ZipFile(r/'v42-measured.zip')
norm=lambda s:s.decode().replace('\r\n','\n')
test='src/learn-deeper/__tests__/prompt-cache.test.ts'
helpfile='test/__snapshots__/help.test.ts.snap'
before=z.read(test)
new=(j/test).read_bytes()
assert new==before.replace(b'expect(initialState().version).toBe(40);',b'expect(initialState().version).toBe(42);\r\n  expect(PipelineState.safeParse({ ...initialState(), version: 40 }).success).toBe(true);')
assert norm((j/helpfile).read_bytes())==norm(z.read(helpfile))
(r/'v42-prompt-cache.test.ts').write_bytes(new)
(j/test).write_bytes(before)
(j/helpfile).write_bytes(z.read(helpfile))
pins=json.loads((r/'candidate'/'pins.json').read_bytes())
areas=set(json.loads((r/'selection.json').read_bytes())['current'])|set(pins['after'])|{test}
patch=''
for f in sorted(areas):
 cur=norm((j/f).read_bytes())if (j/f).exists()else ''
 old=norm(new)if f==test else norm((r/'candidate'/f).read_bytes())if f in pins['after']else norm(measured.read(f))
 if cur!=old:
  patch+=''.join(difflib.unified_diff(cur.splitlines(True),old.splitlines(True),fromfile='a/'+f if cur else '/dev/null',tofile='b/'+f))
p=r/'experiment-from-release.patch'
p.write_text(patch,encoding='utf8',newline='\n')
subprocess.run(['git','apply','--check',str(p)],cwd=j,check=True)
print(len(patch),hashlib.sha256(p.read_bytes()).hexdigest())