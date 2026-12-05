# WP4.1 TDD record

Candidate: `a86ae8c5f45efc4b19e88ca665906098c7c893be`.

- The migration inventory test failed before implementation because the current migration set did not create the required `purge_audit` ledger. Migration 0045 added the protected ledger; the inventory test then passed with all 76 migration-created tables classified (75 business tables plus the separately classified audit ledger).
- The catalog-read test failed before implementation because table discovery used `information_schema.tables`, which hides tables from a least-privilege purger. Discovery now uses `pg_catalog.pg_class`; the regression test passed.
- The database-scope test failed before implementation because non-connectable `template0` was counted as an allowed database. The guard now considers only databases with `datallowconn=true`; the regression test passed.
- Role capability tests now reject missing reviewed DELETE grants and missing narrow SELECT grants for `tenants` and `organizations`.
- Final focused suite: 8 tests passed. Final live verifier: 46 migrations applied, exact role and inventory accepted, six catalog SELECTs, zero destructive statements.
- The Phase 1 contract suite initially failed because the tenant RLS inventory treated the separately classified purge audit ledger as an unclassified tenant table. The validator now leaves `purge_audit` to the explicit purge-policy audit classification; the regression test confirms the separation and the complete contract suite passes 113 tests.
