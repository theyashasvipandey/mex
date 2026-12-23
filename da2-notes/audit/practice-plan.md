# Paired practice selection

Selected after seeing the integration traces and before the first candidate replay. The diagnostic checks a known positive case, a missed grade, a scoped read and single-file edits. It cannot estimate a population effect. Do not replace failures or expand the selection based on candidate outcomes.

- Smoke and single-file edit on v5 click PR 3627.
- Documentation read on v5 click PR 3820.
- Repeated early coverage on dev devicon PRs 2718 and 2730.
- A missing early grade on dev bluebubbles PR 3045, if locally available.

Compare each paired build on the same PR, fresh home and local repository. Report the first full graded claim, unmatched or ungraded text, pointer and late feedback counts, recorded text cost and hook runtime. Keep errors visible. Do not rate a commit reminder as edit prevention. The candidate CLI and native binary may differ from the original integration build, so no causal attribution to a single patch.
