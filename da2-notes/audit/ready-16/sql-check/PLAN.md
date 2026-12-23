# SQLFluff follow-up plan

Use all four SQLFluff tasks from the primary comparison. Same four arms, both solvers, final submissions only. After verifying the score file's hash for each submission, substitute the submitted fragment exactly once into the full file at the original fix revision. Keep the surrounding change, including any registration of a new statement or function parser. Use only the relevant SQL and YAML fixture pair per task at that same revision.

| Task | Dialect | Structural regression |
| --- | --- | --- |
| h02 | ANSI | drop_model |
| h03 | T-SQL | end_conversation |
| h09 | MySQL | convert_function |
| h10 | BigQuery | select_unpivot |

Run each revision's own test__dialect__base_parse_struct. It checks the parse tree and expected hash. No edited assertions. The passing control must be the original upstream fix. The negative control uses that fixture with the full parent dialect file, plus the parent's T-SQL keywords file on h03. Require a red parent and a green fix for sensitivity. Distinguish an environment or collection failure from a regression. One test per task measures that example alone. A passing parse cannot demonstrate that other inputs, lint rules, design constraints or neighboring statements are correct.

Run in a private temporary directory under ordinary sandbox restrictions with external pytest plugins disabled and bytecode disabled. Record the actual wheel versions and hashes because the projects have no lockfile. Use the package version and SQLFluff plugin list in the upstream project metadata. Do not run any SQL against a database. No new solver calls. Report beside the Click check and keep the original assessment intact.
