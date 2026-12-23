from build import *
src=J/'native'
h=src/'internal/hook'
expect=json.loads((RC.parent/'rc8-replay/source.json').read_bytes())
archive=zipfile.ZipFile(RC.parent/'release-source.zip')
frozen=B/'frozen/native'
for p,v in expect.items():
 p=Path(p)
 k=p.relative_to(J).as_posix()
 by=archive.read(k) if k in archive.namelist() else (B/'head'/k).read_bytes()
 assert hashlib.sha256(by).hexdigest()==v,k
 save(B/'frozen'/k,by)
src=frozen
h=src/'internal/hook'
real=J/'npm/hook-win32-x64/bin/mex-hook.exe'
expected='002ec2d2c9661fafca93a78cc05a08cb6ed43a6f02904e687a64c587381c90f9'
assert sha(real)==expected
save('real.exe',real.read_bytes())
save('real.json',dict(location=str(real),hash=expected,version='0.9.0-beta.2.1'))
original=h/'controls.go'
assert sha(original)=='f90b222349d05bc18536702e62910a9a79be20e98f9ba006bf8da80564618535'
body=original.read_text()
m=body.index('\tbefore, err := os.Lstat(file)')
n=body.index('\tdata, err := io.ReadAll',m)
patch=body[:m]+'''	f, err := openControlFile(file)
	if err != nil {
		return err
	}
	defer f.Close()
'''+body[n:]
windows='''package hook

import (
	"errors"
	"os"
	"syscall"
)

// Inspect and read the same handle. Opening the reparse point itself keeps
// a link out of the read and avoids the extra open in os.SameFile on Windows.
func openControlFile(file string) (*os.File, error) {
	f, err := os.OpenFile(file, os.O_RDONLY|syscall.FILE_FLAG_OPEN_REPARSE_POINT, 0)
	if err != nil {
		return nil, err
	}
	info, err := f.Stat()
	if err != nil {
		f.Close()
		return nil, err
	}
	if !info.Mode().IsRegular() || info.Size() > 4096 {
		f.Close()
		return nil, errors.New("invalid control file")
	}
	return f, nil
}
'''
other='''//go:build !windows

package hook

import (
	"errors"
	"os"
)

// Check the leaf before opening it, then verify the opened file still
// matches. In particular, don't open a named pipe to inspect its contents.
func openControlFile(file string) (*os.File, error) {
	before, err := os.Lstat(file)
	if err != nil {
		return nil, err
	}
	if !before.Mode().IsRegular() || before.Size() > 4096 {
		return nil, errors.New("invalid control file")
	}
	f, err := os.Open(file)
	if err != nil {
		return nil, err
	}
	after, err := f.Stat()
	if err != nil {
		f.Close()
		return nil, err
	}
	if !after.Mode().IsRegular() || !os.SameFile(before, after) {
		f.Close()
		return nil, errors.New("control file changed")
	}
	return f, nil
}
'''
replace={}
for k,s in [('controls.go',patch),('control_file_windows.go',windows),('control_file_other.go',other)]:
 p=B/'variant'/k
 if k!='controls.go':assert not (h/k).exists()
 save(p,s.encode())
 replace[str(h/k)]=str(p)
save('valid.json',dict(Replace=replace))
save('source.json',expect)
ld=json.loads((RC/'deployment.json').read_bytes())['ld']
for t in ('once',):
 out=B/(t+'.exe')
 args=['build','-p','1','-trimpath','-tags=','-ldflags',ld]
 if t=='once':args.extend(['-overlay',str(B/'valid.json')])
 args+=['-o',str(out),'./cmd/mex-hook']
 assert not out.exists()
 go(src,*args)
 assert sha(out)!=sha(B/'pkg.exe')
 d=dict(opts=args,hash=sha(out),bytes=out.stat().st_size,version=ld.split('=')[-1],source=sha(B/'source.json'))
 save(t+'.json',d)
 print(t,d,flush=True)
 assert all(sha(frozen/Path(p).relative_to(J/'native'))==v for p,v in expect.items())
 if t=='pkg':print('packaged comparison',sha(J/'npm/hook-win32-x64/bin/mex-hook.exe')==d['hash'],flush=True)

