import fs from 'node:fs'
import assert from 'node:assert/strict'
process.chdir(import.meta.dirname)
const append=(p,s)=>{const original=fs.readFileSync(p,'utf8');if(original.includes(s.trim()))return;fs.appendFileSync(p,'\n\n'+s.trim()+'\n')}
const prepend=(p,s,header)=>{const original=fs.readFileSync(p,'utf8');if(original.includes(s.trim()))return;const i=original.indexOf('\n');assert.ok(i>0&&original.startsWith('# '));fs.writeFileSync(p,(header||original.slice(0,i))+'\n\n'+s.trim()+'\n'+original.slice(i+1))}
append('engineering.md',`## Final verification at a7922be8

The clean run passed **1,627 tests in 118 suites** in 535.53 seconds on Windows, including all 16 sharing tests. This reran both affected sets in a single pass with the normal environment. No tests were removed, and the original timeouts were retained. See [suite log](share.out) and [type checking, Git reproduction and Node build](gitcheck.out). The Go run included 38 packages with tests. The last TypeScript-only commit left the verified native source unchanged.

### Strict process timings

[Raw log](timing.out). Three rounds per operating system and counter mode. Each round measures 200 invocations and its paired bare executable. The test passes when p95 is at most 17 ms or at most 8 ms slower than the bare executable. The exit code printed at the very end belongs to the Linux step. **The Windows step failed.**

| Host | Counters | Round 1 p95 | Round 2 p95 | Round 3 p95 | Passes |
|---|---|---:|---:|---:|---:|
| Windows amd64 | Off | 27.22 ms | 26.60 ms | 26.91 ms | 0/3 |
| Windows amd64 | On | 32.53 ms | 30.04 ms | 29.56 ms | 0/3 |
| WSL2 Linux amd64 | Off | 9.07 ms | 8.47 ms | 8.25 ms | 3/3 |
| WSL2 Linux amd64 | On | 9.75 ms | 8.76 ms | 8.86 ms | 3/3 |

Windows missed by 8.85–14.99 ms over bare, including 0.85–6.99 ms above the fallback allowance. The Linux result says nothing about native Windows process costs.

The [Windows diagnostic](startup.out) rotated 200 matched blocks after ten warm-up blocks. The median paired difference between the new no-op and the parent no-op was +0.207 ms. A descriptive 95% bootstrap interval was −0.189 to +0.608 ms. Loading the linked executable without an event added 5.998 ms over the bare process by paired median. Handling the event added another 2.730 ms by paired median. These medians are separate from the p95 release gate. The largest delay occurs before any decision about a learned entry. The earlier [startup experiment](../../scratch/join/quiet-startup/README.md) also failed the counter-enabled budget after deferring regular expressions.

**Keep release on hold.** The result warrants separate work on process initialization and the path that records counters. Do not remove counters, bypass checkout and privacy checks or weaken the timing test to obtain a pass. The controlled project results cannot replace independent measurement of fresh extraction or model costs. No startup architecture change was included here.

Run \`node record.mjs\` from this directory to verify the [file manifest](manifest.json) against the isolated checkout at the recorded revision.`)
append('../../progress/join.md',`## 14 December 2026, review scope and attribution

- [Study](../audit/decision5/report.md) and [40 session rows](../audit/decision5/trials.csv). Two selected projects, four randomized conditions, then eight ownership checks. Both MEX versions passed 8/8 in comparison. Ordinary guidance and released retrieval with saved findings each passed 6/8. The pre-existing OpenSandbox advantage accounted for both differences. All PHP decisions tied. The official guide covers the same question.
- At \`c3459bc3\` the shared hook recognizes a direct import associated with a broad trial. The one-rule test tree census went from 1/30 direct imports and 2/1,166 other files to 30/30 and 0/1,166 respectively. Optional citations fit after claims, survive merging and do not create false changes on resume. Explicit personal labels corrected the observed ownership errors in a separate follow-up. [Future agent notes](../design/oss/0.9/other-agents-parity.md).
- At \`a7922be8\` a lost Git answer no longer causes a second write under share or upgrade. [Engineering record](../audit/decision5/engineering.md) includes the original failures, reproducer, clean 1,627-test run, native checks, Windows timing failures and Linux passes. No push, release, new paid run or independent evaluation.`)
prepend('../../progress/oss98-evidence.md',`## 14 December 2026, import relevance and personal guidance

**Hold release.** Local branch at \`a7922be8\`. [Study and grading audit](../audit/decision5/report.md) distinguish improved delivery from unchanged edit quality on the PHP task. The separate ownership check had 8/8 correct edits and no false team attribution. [Functional and timing evidence](../audit/decision5/engineering.md) documents the Git fix and 1,627 passing tests. Windows timing remains 0/6. The independent keys and paid measurements remain untouched. [Private learning-09 handoff](../design/oss/0.9/implementation/learning-09/handoff.md).`)
prepend('../../STATE.md',`## 14 December 2026, review evidence and sharing

Start with [latest report](audit/decision5/report.md), [tests and release blockers](audit/decision5/engineering.md), [cross-agent notes](design/oss/0.9/other-agents-parity.md) and [acceptance history](progress/oss98-evidence.md). The isolated product checkout \`join\` on \`da2/verify-delivery\` is at \`a7922be8\`, 54 local commits since d8f90b4e. Two new changes preserve the scope and ownership of prior review advice and prevent repeated Git writes after a timeout. User checkout untouched, no push, sealed sets untouched. No new paid learning.

Only OpenSandbox separates MEX from archived Trail retrieval in the 32-start comparison. The final eight attribution checks are separate. The full clean run passed 1,627 tests in 118 suites. Native Windows p95 failed 6/6. WSL2 passed 6/6. The paired timing estimate shows no clear regression against the parent. Keep release on hold.`,'# STATE (resume here first) — updated 14 Dec 21:26 IST')
append('../../design/oss/0.9/implementation/learning-09/handoff.md',`## Latest verification

The [clean Windows suite](C:/mex-test-tmp/da2/audit/decision5/share.out) passed 1,627 tests in 118 files. Native checks, vet, Node build and type checking passed. The [strict startup test](C:/mex-test-tmp/da2/audit/decision5/timing.out) ran three times with counters enabled and three times with counters disabled on each platform, 200 samples per setting per round. Windows failed all six at 26.60–32.53 ms p95. WSL2 passed all six at 8.25–9.75 ms. A separate paired comparison found a median +0.207 ms change against the previous executable, with the descriptive interval spanning zero. Most of the measured excess appears before handling an event. Keep the release blocked. No release settings changed.`)
