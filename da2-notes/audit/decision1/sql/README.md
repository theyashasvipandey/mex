# SQLFluff paired decision test

Keep this directory private to the runner. Model inputs come exclusively from the selected fields of sqlcase.json and sqlcontrol.json. Hide IDs, file system paths, other arms, test answers and scores from participants.

## Source and controlled change

The public source is SQLFluff commit ea37df813592c6b34975045712c4865557fca66e, read from ../../../k5/repos/sqlfluff. The tested code uses the source checkout. The 4.2.2 distribution provides package metadata and dependencies. The runtime versions are recorded in requirements.txt. Both tasks are synthetic draft reviews. No history or later reviews enter the dataset.

build.py reads all twelve files directly from the Git object, normalizes line endings and inserts exactly two blocks in dialect_mysql.py. Keep the first successful read at lines 2368–2508, inclusive. Both first windows contain 4,408 characters. The shared task, cards and search corpus differ between variants only by the insertion index in the staged grammar. selftest.py proves the two additions are reversible and checks the equality of all other content.

The common helper at line 333 wrongly accepts WITH CUBE and repeated modifiers. A lone WITH is already rejected. In sqlcase the class at line 2387 inserts at index 5, after the ANSI Dedent. The parse succeeds but LT02 moves WITH ROLLUP to the level of the next clause. In sqlcontrol the position is already correct at index 4. Both require a real patch. Changing just the modifier to Sequence("WITH", "ROLLUP") solves the control. In the case also select at=4, at=-1, before=Dedent or a local equivalent.

## Scoring and review

The caller materializes exact edits against existing files. Run python -B score.py ABSOLUTE_PAYLOAD_PATH. It prints a single JSON object. The scorer ignores host, treatment and reason. The declarative extractor checks all unrelated AST nodes against the draft, permits bounded grammar constructors and supplies these trusted objects to the pinned parser in memory. The scorer never imports, compiles to executable bytecode or runs the participant's source file. It exercises fixed SQL strings with raw templating, local configuration disabled and the LT02 rule alone.

Each supported answer receives 30 behavior checks and a patch requirement. These cover ten positive parses, four suffix scope checks, nine malformed variants, four formatting stability checks and three formatting repairs. The incorrect indentation probes include nested and split suffixes. Alternative signatures outside the small grammar language or infrastructure errors produce requires_review=true and should be adjudicated separately from behavioral failures. In particular a new parser class or renamed helper may require review.

The position diagnostics are descriptive. A correct alternative receives full behavioral credit. For control responses with group_expression_unchanged=false, check the rationale before attributing a rewrite to blanket advice. A rewrite alone cannot establish intent. This benchmark measures this scoped change and does not establish a dialect-wide rule or general model performance.

## Reproduction

Run from this directory with the supplied CPython 3.14 environment. To provision an empty dependency directory, set UV_CACHE_DIR, TMP and TEMP inside this directory and run uv pip install --target ./deps --only-binary :all: --link-mode copy -r requirements.txt.

Before freezing, python -B build.py reproduces the two JSON fixtures. python -B selftest.py checks source fidelity and 13 expected outcomes. It writes private/witnesses.json with exact reference edits, each check, the aggregate parse order and the LT02 output for baseline and reference. The controls cover unchanged drafts, one-sided repairs, compulsory modifiers, an incorrect append, an unsupported constructor, valid absolute and relative indexes, named marker, inline modifier and explicit local grammar.

The SHA-256 digests of the frozen tasks are

- sqlcase.json 88b1f234aa7882d2c5a4b352614494fbcf4f5f19ef758f44fc599eff3408dedf
- sqlcontrol.json a23583b7b17e433b43230626ce40db21707ee1c6f1b5b4029650d243a5031a73
