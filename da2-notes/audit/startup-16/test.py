from build import *
root=B/'frozen/native'
h=root/'internal/hook'
bench=B/'variant'/'control_io_test.go'
formatted=subprocess.check_output(['C:/Program Files/Go/bin/gofmt.exe',str(B/'bench.go')])
save(bench,formatted)
valid=json.loads((B/'valid.json').read_bytes())
for mode in ('before','after'):
 changes=dict(Replace={} if mode=='before' else valid['Replace'].copy())
 changes['Replace'][str(h/'control_io_test.go')]=str(bench)
 overlay=B/('test-'+mode+'.json')
 save(overlay,changes)
 opts=['test','-buildvcs=false','-p','1','-parallel','1','-count','1','-mod=readonly','-overlay',str(overlay),'-v','-run','^Test(ControlFileBoundary|ControlLink|SessionControlsSurviveHookProcessRestarts|ControlsKeepCaptureAndBroaderOffIndependent|MalformedControlsDisableMEXWithoutBlockingAgent|TerminalOffDoesNotReadInputOrHome|FailedSessionWriteLeavesPromptUnconsumed|CaptureOffSavesNothing|HookTelemetryHonorsSwitchesAndCI|HookTelemetryKeepsStoredOptOutAndFailsOpen)$','./internal/hook']
 opts2=['test','-buildvcs=false','-p','1','-parallel','1','-count','5','-mod=readonly','-overlay',str(overlay),'-benchmem','-run','^$','-bench','^Benchmark(Read|Missing)ControlFile$','-benchtime=400ms','./internal/hook']
 print(mode,flush=True)
 for kind,cmd in [('test',opts),('bench',opts2)]:
  result=subprocess.run(['C:/Program Files/Go/bin/go.exe',*cmd],env=buildenv(),cwd=root,capture_output=True,timeout=180)
  save(kind+'-'+mode+'.log',result.stdout+result.stderr)
  print((result.stdout+result.stderr).decode()[-1800:],flush=True)
  assert not result.returncode

