from pathlib import Path
import os,subprocess,shutil,tempfile
root=Path(__file__).resolve().parent
with tempfile.TemporaryDirectory(prefix='mex-notice-') as d:
    p=Path(d)
    env={'PATH':str(p)+':/usr/bin:/bin','HOME':d,'TMPDIR':d,'GIT_ALLOW_PROTOCOL':'file','MEX_HOME':str(p/'mex'),'MEX_OFFLINE':'1','GIT_CONFIG_NOSYSTEM':'1','GIT_TERMINAL_PROMPT':'0'}
    for f in ['hook-linux.test','check-linux.test','mex-hook','floor']:
        shutil.copyfile(root/f,p/f)
        (p/f).chmod(0o700)
    shutil.copyfile(root/'bare'/'main.go',p/'main.go')
    # The Windows Go toolchain builds both Linux executables with the test's flags.
    # Accept only the two build requests and check the emitted floor source.
    adapter=p/'go'
    adapter.write_text('''#!/bin/sh
set -eu
[ "$#" = 7 ] && [ "$1" = build ] && [ "$2" = -trimpath ] && [ "$3" = -ldflags ] && [ "$4" = "-s -w" ] && [ "$5" = -o ] && [ "$7" = . ] || exit 80
case "$6" in
 "$TMPDIR/"*/mex-hook) exe=mex-hook;;
 "$TMPDIR/"*/floor) exe=floor; cmp ./main.go "$TMPDIR/main.go";;
 *) exit 81;;
esac
install -m 755 "$TMPDIR/$exe" "$6"
''')
    adapter.chmod(0o700)
    subprocess.run(['uname','-srmo'],check=True)
    subprocess.run([str(p/'check-linux.test'),'-test.v','-test.run','^TestPackageNoticeBindings$'],cwd=p,env=env,check=True)
    hookdir=p/'cmd'/'mex-hook'
    hookdir.mkdir(parents=True)
    shutil.copytree(root.parent.parent/'join'/'native'/'record'/'schema'/'hooks',p/'record'/'schema'/'hooks')
    subprocess.run([str(p/'hook-linux.test'),'-test.v','-test.count=3','-test.parallel=1','-test.run','^TestNoOpTiming(WithCounters)?$'],cwd=hookdir,env=env,check=True)
