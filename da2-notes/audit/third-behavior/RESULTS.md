# Controlled file edits, 14 December 2026

All 24 first attempts parsed, applied and matched independent patch reconstruction. Each table cell shows the three positive repairs that satisfied both the explicit task and the repository convention. The last column reports the separate single-asset control.

| Generator | Arm | Positive repairs | Control |
|---|---|---:|---|
| Claude Opus 5.5 | Base | 1/3 | Pass |
| Claude Opus 5.5 | MEX | 1/3 | Fail |
| Claude Opus 5.5 | Trail init | 1/3 | Pass |
| GPT-6.2-sol | Base | 1/3 | Pass |
| GPT-6.2-sol | MEX | 2/3 | Fail |
| GPT-6.2-sol | Trail init | 1/3 | Pass |

**One useful change and two regressions** were observed in MEX against either comparator. Codex added the Bifrost page icon only with MEX. Every arm restored the title and description. The pin's original page uses a gear and Codex chose sliders. The convention checks a populated icon field. Visual rendering was not tested.

Every Click patch produced the same literal diagnostic. It satisfied the stderr request and left the user-facing message untranslated. This function binds the name underscore locally to a string, so a direct use of that name for gettext would break the patch. No model actually introduced that error.

All six multicolor Devicon edits chose the physical plain asset. For the single-color Apex case the MEX replies contained a categorical instruction against original font entries and a related alias rule. Both generators then listed the nonexistent plain file and treated plain as an alias. The pinned [build helper](https://github.com/devicons/devicon/blob/7330accdbc47e2dc0c19789a48533c4a3c50fe58/.github/scripts/build_assets/filehandler.py#L90-L103) skips alias names. Neither patch would supply a file to the font builder. All four base and Trail attempts used the physical original. Prioritize checking proposed categorical rules against the actual build contract and documented exceptions. A condition about path and color count remains useful.

## Scope and correction

The [protocol](PROTOCOL.md) fixed the tasks and checks before collection. The test used assisted, localized edits in public development snapshots. The MEX inputs were actual first-learned-read replies from the same paths on later practice revisions. Bifrost used product revision 00032bf2. Click and Devicon used 898a0cf8. Trail used its saved initial lines. Neither comparison establishes the performance of current live hosts. Both providers saw the same archived Claude Code messages and worked in separate high-effort, tool-free sessions. The graders parsed data, checked the Click AST and applied unified diffs. They did not execute generated code, run upstream builds or submit changes. The cases were deliberately selected to make policy observable. This sample cannot support product-wide or statistical claims.

The [initial scores](results-initial.json) incorrectly rejected one Codex base answer that aliased the plain font as original while a separate original SVG existed. The [pinned contributor guide](https://github.com/devicons/devicon/blob/7330accdbc47e2dc0c19789a48533c4a3c50fe58/CONTRIBUTING.md#L209-L213) limits aliases to fonts. Babel, Facebook and TypeScript use the same arrangement. The corrected validator accepts it. [Independent reconstruction](verify.mjs) confirms that only this outcome changed and all underlying patches and receipts stayed identical. The [corrected scores](results.json) are primary. Distinct fingerprints establish separate input identities and do not on their own prove provider-side isolation.

## Recoverable gate evidence

[Devicon gate inputs](devicon-gate.json) contain four GateRule objects. Each includes its exact primary source quotation as preserved in the original v4 export and the identical r5m entry. The exported entry ID replaces the original draft ID, and route is reconstructed as code-rule. The [provenance file](devicon-provenance.json) lists all 22 source-check references. The export omits the original provider cache and learning homes. The current local development database has zero observations. A full array of verified source quotations cannot be reconstructed from hashes. Never count these four inputs as a complete reproduction of the evidence originally available.

The [Devicon witnesses](devicon-counterexamples.json) include 147 simple physical original fonts, 15 without a plain alias. Explicit optionality in the contributor guide conflicts with a mandatory alias rule. The separate [cross-repository checks](other-evidence.json) find a moved InsForge public schema target and exceptions to naming rules. Bifrost's icon convention is supported on the selected client page, but 154 of 369 tracked MDX pages have title and description fields without an icon. Existing exceptions warrant scope review. They cannot alone prove what maintainers require of a new contribution.

## Reproduction

From the da2 directory, with Python, PyYAML, Git and Node installed, run the commands below. They reuse existing artifacts, compare hashes and fail on changed inputs. No CLI generation is invoked.

```powershell
python -B audit/third-behavior/prepare.py
python -B audit/third-behavior/tests.py
python -B audit/third-behavior/score.py
node audit/third-behavior/verify.mjs
python -B audit/third-behavior/devicon.py
python -B audit/third-behavior/others.py
```
