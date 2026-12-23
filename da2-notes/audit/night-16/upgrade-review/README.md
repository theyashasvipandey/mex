# Offline review of the RC4 upgrade outputs

**The release gate remains failed.** The MEX and committed Novu branches each contain two additional tracked files. Both committed pairs pass the content and provenance checks below. The gate cache cannot establish whether other assertions also failed. No product, fixture, manifest, CI file, user home, Git checkout or prior evidence was modified.

## Observed paths and counts

For each cached workdir the teammate HEAD equaled the recorded upgrade commit. Its actual base-to-commit Git path list, with rename detection off, exactly matched the paths in that upgrade receipt. Personal counts came from directory entries only. No personal note contents were read. Team paths and personal filenames did not overlap in any project.

| Scenario | Pinned tracked | Actual tracked | Other tracked after removing the native pair | Team | Personal |
| --- | ---: | ---: | ---: | ---: | ---: |
| hono-committed-crlf | 37 | 37 | 37 | 32 | 0 |
| mex-in-tree-pr | 52 | 54 | 52 | 29 | 2 |
| novu-as-found | 10 | 10 | 10 | 7 | 161 |
| novu-committed | 174 | 176 | 174 | 168 | 0 |
| hono-unpushed-as-found | 38 | 38 | 38 | 32 | 0 |
| hono-behind-default | 37 | 37 | 37 | 32 | 0 |

All 300 team entries and 163 personal entries are accounted for by count across these six fixture instances. The original release manifest pins counts and corpus inputs. It does not provide expected historical path lists. The post-subtraction counts therefore do not prove byte or path equality with a separate earlier nonnative run. [report.json](report.json) includes SHA-256 digests over the sorted path arrays and receipt identities.

## Provenance and exact rendering

Neither native path existed at any of the six bases. Exactly two upgraded tips have both files. In each, .mex/native.json is version 1 with a single mapping for .claude/rules/mex.md. It contains the SHA-256 of the actual Git blob. Both manifests equal the expected serialization byte for byte. The LF rule blobs match an independent exact reconstruction from the generated header, whitespace-normalized team entries in ID order, per-entry comments and final line endings. The 6 KiB Claude limit is satisfied. There is no additional content.

Every rendered ID maps to the committed .mex/learned team entry by path and metadata. All four occurrences are active, repository-wide, docs-backed rules or procedures with a single complete Markdown section check. None are learned trials or personal files. The original document hash matched each baseline blob. Each heading was unique and each section digest matched both pre- and post-upgrade, including the three entries whose surrounding .mex/AGENTS.md file changed. The fourth comes from .mex/context/setup.md. One stable ID appears in both projects with different source hashes, so review it per project. The source-level evaluator contract in native/check/eval.go and markdown.go uses the section hash for a passing complete section. This independent check used src/knowledge/sections.ts. It did not replay the historical native process, inspect its private input or recover a transient runtime verdict.

[review-candidates.json](review-candidates.json) contains proposed review data, including ordered team IDs, content and source-section digests and both native Git file digests per applicable scenario. No human document or rendered prose is reproduced in this folder.

## Windows caveat

Both teammate clones materialized the exact Git rules with CRLF. The raw working-tree digests do not equal the LF manifest digests. Removing CR from CRLF reproduces the committed bytes exactly in both cases. The existing upgrade gate compares committed text with line endings normalized. The earlier count failure is independent of this observation.

There is a separate maintenance risk. src/knowledge/files.ts reads raw text. src/knowledge/native-write.ts around lines 495 and 548 compares the raw text digest when replacing or removing a generated file. The scratch worktree supplies no journal writer, and a fresh teammate has no local ownership record. A native update may preserve the untouched CRLF clone file as modified, leaving outdated advice. This is source evidence, not a reproduced later rebuild. Add focused Windows tests for an unchanged automatic CRLF conversion, subsequent replacement and removal, and one true manual edit still protected. Preserve ownership safeguards. Do not broadly accept normalized hashes for arbitrary user files.

## Release policy and proposed review

1. Retain the original failed report. scripts/gates/README.md around line 127 explicitly requires a reviewed manifest and digest update for changed counts. scripts/gates/upgrade.mjs pins the fixture bytes and checks every expected count. scripts/gates/catalog.mjs requires upgrade since beta.1. The README's old description of Novu as a refusal conflicts with the pinned ready scenario. Treat the actual fixture as authoritative pending documentation review.
2. Fix the evaluator contract first. The upgrade preview deliberately calls writeSharedKnowledgeFiles on a scratch worktree, generates only shared outputs and gates checked entries on current native evidence. Node uses MEX_HOOK_BINARY when explicitly supplied, otherwise the installed platform package. Agent CLI discovery on PATH does not drive this shared pass. The final job in .github/workflows/gates.yml builds native/bin/mex-hook for graph checks but does not explicitly bind that executable to the upgrade child. Graph overrides do not propagate to upgrade. The source package declares no platform hook dependency. Presence of the executable and resolution of the upgrade evaluator are separate facts. The original process environment was not preserved in the reduced report.
3. For a reviewed native-capable profile, bind the exact built binary and require successful evaluation. Explicitly check the two generated paths for MEX and Novu-committed, their single-entry manifest, exact rule blob, approved team IDs, held complete section checks and no unapproved or personal text. Require their absence in the other four scenarios. Keep all original direct checks and counts for nonnative paths. Preserve a separate explicitly defined fallback scenario for an unavailable evaluator. Do not infer the profile from which counts happened to pass.
4. Before revising the fixture, test missing, extra, tampered and cross-project note IDs, broken source checks, manifest corruption, personal-only entries, and unexpected output paths. Review the expectation data under scripts/gates/upgrade-corpus/manifest.json and the corresponding UPGRADE_CORPUS_SHA256 in upgrade.mjs together. Retain the digest tampering tests in scripts/gates/test/upgrade.test.mjs. Keep private diagnostics out of published evidence.
5. Verify determinism and the Windows caveat in a clean follow-up. The required CI matrix includes Ubuntu, macOS and Windows for the same commit and release. This offline inspection establishes no release pass and does not justify globally accepting either total, a blanket two-file allowance, or suppressing the evaluator.

## Evidence

The first script used only small Git tree queries, named public fixture blobs and metadata. No installation, upgrade, model, native session, external action or full suite ran. The six scenarios were checked serially. [review.mjs](review.mjs) is write-once and requires the original cache. [check.mjs](check.mjs) checks the saved evidence without the workdirs. The cache is no longer required for this report.

* report.json SHA-256 a77641444044de20b3d8fbeab08ba477306740e40a731d1a040039f899489ea8
* review-candidates.json SHA-256 0cf0688e24fc05335e0a8f2185934d86a88ee5b9f398714f2fe01b1d2830f71e
* Original corpus manifest SHA-256 ae5519af82ecb4babf7c66413f55cd81f09ae7f4e4d66051ee1e77640c86decd
