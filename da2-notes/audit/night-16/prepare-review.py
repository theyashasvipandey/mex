from pathlib import Path as P
import hashlib
out=P('grading40')
out.mkdir()
for name in ('grade.mjs','judge.mjs','compare.mjs','evidence.mjs'):
 v=(P('grading')/name).read_bytes().replace(b"'v39'",b"'v40'").replace(b"/night-16/grading'",b"/night-16/grading40'")
 with (out/name).open('xb')as f:f.write(v)
 print(name,hashlib.sha256(v).hexdigest())