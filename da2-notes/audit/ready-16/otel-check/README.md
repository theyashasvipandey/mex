# OpenTelemetry fragment results

Use the [plan](PLAN.md), [fixture assembly](prepare.py) and [per-answer scorecard](scores.json) together. The three primary questions involved completion of a callback, extraction of an operation name and recording successful or failed process exits. The same archived answers represent 24 solver-condition slots. The fix and answer were often identical. Thirteen distinct runs suffice for the full controls and candidate matrix.

| Task | Original fix | Old fragment | All four conditions |
| --- | --- | --- | --- |
| h06 DBAPI comment handling | Pass | Two failed subtests | 2/2 each |
| h11 gRPC registration | Pass | Pass | Excluded from the aggregate |
| h12 Click exit recording | 4/4 | 2/4 | 2/2 each |

The [first attempt](phase1/rows.jsonl) completed DBAPI. Generated protobuf stubs on h11 could not load under the compiled protobuf backend. [Attempt two](phase2/rows.jsonl) used the Python protobuf backend. Windows asyncio's private socket pair was blocked by the test wrapper. All four Click tests completed in this phase. [Attempt three](phase3/rows.jsonl) allowed local loopback sockets and ran only h11. It used the upstream localhost service. The [original gRPC test](phase3/h11-ed4f5bf3a1d8.log) passed even with the old registration code. The test patched a base method and did not distinguish the two implementations in this environment. Every gRPC invocation also emitted warnings. No gRPC upstream pass contributes to the headline score.

We separately tested [the callback branch directly](boundary.py) with a test double that can throw the exact exception. Six combinations cover an ordinary completion, a rejected registration and an unrelated error on both OK and failed calls. The original fix and every submitted answer passed all six. The old code failed both rejection tests. This is a post hoc unit check. It is kept separate from the upstream comparison.

[DBAPI and Click wheels](pinned.txt) come from the 0.67b0 line and [gRPC wheels](../grpc-check/pinned.txt) from 0.65b0, with compatible SDKs. This substitutes released core wheels for development versions while retaining the respective repositories’ own contrib sources. All work was done in temporary sandboxes on Python 3.14.0. No database or external tracing service was used. [Collection](collect.py) verifies the phase sequence. [Grading](grade.py) reads the chosen logs. [The aggregate checker](../runtime.py) verifies the direct tests and the cross-project results.
