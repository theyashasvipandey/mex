# Independent inspection of native delivery on 16 December 2026

Reviewed the pinned RC3 selector, shell prefix reader, startup fallback and ledger handling. No production edits, client sessions, external calls or new grades. Go overlays used local delivery fixtures and archived development traces. Commands in the fixtures are data, never executed.

## A structural hint could bypass its own evidence

In RC3 delivery/task_read.go, readFocus.applies returned true on a non-documentation read in a small scoped folder before consulting matchesFolder. This shortcut affected metadataRead, manifestRead and memberRead as well as namedRead. A matching task alone could consume the once-per-epoch delivery even though ordinary relevance had failed and the file supplied no qualifying evidence. The bounded read parser and prefix check in delivery/moments.go correctly reject filtered shell output as a prefix. The defect occurred downstream.

The synthetic lib/** personal trial in guards_test.go exercises Handle and the real test ledger on both hosts. In guards.log, a filtered jq projection of nested scripts, a mis-cased Scripts key, a helper.js read for a runner question and a helper.js read for a documentation title all surfaced the rule prematurely. All eight cases subsequently withheld the rule at the valid package.json or docs.md read. The valid scripts control passed on both hosts.

The only-task_read.go overlay restricts the non-broad shortcut to namedRead. All eight premature deliveries disappeared and all eight valid later reads displayed the rule. Existing ordinary relevance remains independently sufficient. The same branch covers memberRead, which had existing unit tests but no new host-level example here. only.log has 132 passing test and subtest entries and no failures. only-summary.json matches all 336 archived RC3 decision vectors exactly.

## Separate initial request

An explicit first instruction to fix the billing report format, followed by an unrelated keyboard shortcut question, was deferred on both hosts. The instruction alone surfaced the matching rule. A blanket hasEarlierRequest check would reintroduce the known RC2 losses and misplaced matches in ../retention/RC3.md.

The narrow overlay retains the first change and limits a second exception to an initial imperative, at least two subject words entirely within the rule condition, and one distinct question ending in ?. It preserves the returned question terms, including plural handling. Both synthetic cases now pass. All 134 test and subtest entries pass, and all 336 archived RC3 vectors remain identical, including Novu #12103 and the two RC2 negatives. This exception is experimental. An imperative can also introduce context for a question using a pronoun. With no historical positive showing the need, prefer retaining RC3 question behavior and addressing the structural issue separately.

## Scope and timing

No additional high-confidence issue found in the reviewed ledger branches. A previously recorded startup can suppress the unrecorded fallback only with evidence of a matching prior marker. A failed or timed-out open, exhausted writer deadline, or a concurrent uncommitted start can still leave no proof and allow the fallback. Existing 200 ms busy and 250 ms writer budgets leave little headroom. Behavior tests and this review do not establish latency or exactly-once delivery during storage failures.

inspect.py pins the selector and reuses ../retention/retention_test.go with separate inspection outputs. Archived traces cover candidates before final packing and receipt writes. The host fixture separately covered actual visible lines and repeat behavior. This is developer regression evidence on existing traces and synthetic cases. No release sets or live host tests were used. The private driver is write-once to protect its logs. The existing prefix-* evidence is separate and untouched.