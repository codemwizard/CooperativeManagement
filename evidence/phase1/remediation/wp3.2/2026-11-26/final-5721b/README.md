# WP3.2 implementation audit runs

These logs were produced while changing the WP3.2 Cucumber profile and live fixtures. They are diagnostic development evidence, not the final clean-candidate acceptance run.

- `consent-bdd-dev.log` records the first live PRV-001/002/003/004 run. The consent scenarios passed; teardown failed because the fixture deleted a synthetic user before its `user_person_links` row. The teardown was corrected.
- `consent-bdd-dev2.log` records the corrected run: four scenarios, 31 steps, all passed.
- `domain-full.log`, `db-full-isolated.log`, and `api-full.log` record the full relevant package suites after the change.
- The static gate logs record typecheck, architecture, traceability, contract/graph validation, and runner regression results.
- The sibling candidate-specific BDD run directories retain both the clean 5721 source-candidate run and the dirty development attempts with their Cucumber reports and summaries.

The implementation source is committed separately. The clean live BDD acceptance run must be performed against that new source commit before WP3.2 is marked accepted.
