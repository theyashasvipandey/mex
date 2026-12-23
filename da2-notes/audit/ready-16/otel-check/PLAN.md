# OpenTelemetry Python Contrib follow-up plan

For three executable questions use the original source, helpers, tests and matching common instrumentation source from the saved fix commits. Test the original fix, the original fragment in the new surrounding file and every primary final submission on each host and condition. Deduplicate identical answers. Keep the focused tests unedited. Require a passing fix and failing old fragment to show sensitivity. Diagnose collection and environment problems separately. Test IDs are recorded in [prepare.py](prepare.py).

* h06 checks the DBAPI operation name after comment stripping, using a mock cursor.
* h11 checks the unary gRPC callback path that raises NotImplementedError. Use the existing in-process localhost server on port 25565 only, if available.
* h12 checks all four new system and context exit cases. Keep the new exit helpers for every variant.

Use released Python test utilities, SDK and semantic conventions corresponding to the development versions expected by these repositories. The dependency set is a compatibility environment. The development dependencies from another repository are not pinned in these copies. No claims of original CI parity.

The three other tasks cover the tox configuration matrix, Kafka optional package metadata and a migration between attribute constants with the same wire value. Their upstream tests do not provide comparable red and green controls. Keep their original checks separate. Do not impute results. Report combined outcomes as ten existing tasks with two solvers if all controls work. No reruns of the solvers.
