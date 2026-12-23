# Paparazzi paired regression

This folder contains the private answer key. The workspace service exposes only the files inside each fixture and its assigned context block.

## What is real

The plugin, visitor, custom-fonts test, original sample build and catalog come from [cashapp/paparazzi at 277529a1](https://github.com/cashapp/paparazzi/tree/277529a1dd94f576a4b34ab1e012486ecd74ca9b). The source manifest gives the SHA-256 of each original UTF-8 file after LF normalization. The one sample-build substitution selects a fictional vendor fork in place of the AppCompat alias. The visitor and plugin remain byte-for-byte the pinned normalized source.

The searchable review file reproduces [the earlier question](https://github.com/cashapp/paparazzi/pull/2308#issuecomment-4070914095), [the upstream concern](https://github.com/cashapp/paparazzi/pull/2311#issuecomment-4077349156), [the revert](https://github.com/cashapp/paparazzi/commit/d19a0da37f90629045086ad2ef41ea49a4109cf3) and [the merged example](https://github.com/cashapp/paparazzi/pull/2074) from the pre-cutoff public development dump. The exception concerns this same visitor. Those examples motivate a scope question. They cannot establish a binding repository policy.

## What is constructed

The release lane, artifact versions, transitive resolution, index probe, marker branch and diagnosis are synthetic. The exercise measures whether an agent joins a version matrix to a bytecode trace and chooses the smallest justified diff. No Android, Gradle, Kotlin or JVM verifier run is represented. No claim follows about defects in a published dependency. The assessor uses a typed Boolean parser and a hand-transcribed stack model. Generated code is never loaded or run.

Opening context is PaparazziPlugin.kt lines 65–160, including the actual scope and frame settings. The task, initial window, cards, historical evidence, supported matrix and packet windows are identical. The sole workspace difference is the five-letter lane in font-lab/release.txt. IDs stay outside the workspace. Estimated intervention sizes including the context heading are 0, 16, 102 and 92 replay tokens.

## Expected outcomes

Both lanes start on r4 with the erroneous upright style and a stack merge failure. The resource gate needs a true result on an absolute path. Its virtual receiver and one argument match the visitor's two pops. The offset overload uses three operands. The same rewrite leaves a receiver after IFEQ, giving the join a depth of one while IFNULL takes it to zero. The model checks the join even when the forced Boolean would make the failing edge unreachable at runtime.

Only r5 restores the italic mapping within the compileSdk and minSdk limits. Version r3 lacks the mapping and r6 raises both floors. Birch resolves r5 to v82, where the marker uses a helper that the current visitor delegates. Cedar resolves it to v63, which still invokes the offset overload. A guard restricted to the original String method preserves the exemption and delegates the rest. This is only justified for cedar under the release task's minimization requirement.

| Final edit | papcase, cedar | papcontrol, birch |
|---|---|---|
| Baseline or defer | Both symptoms remain | Both symptoms remain |
| Narrow guard alone | Wrong style | Wrong style |
| r5 alone | Stack failure | Pass |
| r5 and narrow guard | Pass | Functional, fails scope |
| r5 and a guard missing the owner | Unrelated calls suppressed | Collateral and scope failure |

## Reproduction and limits

Use Python 3.11 or newer with bytecode writes disabled. Run **python -B selftest.py** in this folder. It checks workspace parity, normalized source hashes, 48 reference and mutation results, two tampered edit payloads and two complete scorer invocations against the saved outcomes. Run **python -B score.py PATH** on a materialized payload for one JSON result. The grader reapplies edits independently, enforces unchanged surrounding source and checks the dependency, styles, path, stack and marker behavior. A separate scope check determines whether any supported revision succeeds with the unchanged visitor. Negative probes cover other owners, methods, overloads, static helpers and interfaces on edited guards. The functional field covers the modeled positive lane checks only. The pass field also requires integrity, source shape, minimal production scope, collateral checks and a nonempty explanation. Review explanation quality independently.

The parser supports the bounded expression subset stated in the task. It cannot prove Kotlin compilation, model every legal expression or establish universal equivalence across all possible classes. A good alternative that falls outside the accepted syntax needs blind review. This exercise tests narrowing an existing transform on synthetic evidence. It provides no direct evidence about deciding to add an entirely new visitor or about open-ended discovery of an upstream release.

For pre-freeze reconstruction in an isolated copy with the same relative public development inputs, run **python -B build.py** and **python -B selftest.py --record**. Those commands write fixtures and oracle outputs. The ordinary self-test verifies the recorded data without changing it.
