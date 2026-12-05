# WP4.2 test-first evidence

**Date:** 2026-12-05

**Scope:** Restricted synthetic-tenant purge/reseed, preserved session history, atomic audit, and migration-role bootstrap integration.

## Red phase

- Added the migration-path contract assertions before changing `run_migration_test_gate.mjs`, `bootstrap_wp1_5_database.mjs`, or `finalize_wp1_5_database.mjs`.
- Ran `npx vitest run tests/tooling/phase0_scripts.test.ts --reporter=verbose`; the new assertions failed because all three WP1.5 setup/finalization paths omitted `symphony_phase1_purger`.
- Before implementing the purge operation, the focused Vitest invocation also failed because `packages/db/src/purge-seed.ts` did not exist. That failure demonstrated the WP4.2 behavior tests were exercising a missing implementation.

## Green phase

- `npx vitest run tests/tooling/phase0_scripts.test.ts --reporter=dot`: 15 passed, 1 skipped. The regular migration test gate creates the restricted, non-inheriting purger role with no database `CONNECT` grant; WP1.5 CI bootstrap provisions it; the finalizer validates that it has no role memberships.
- `npx vitest run src/__tests__/purge-preflight-readonly.test.ts src/__tests__/purge-target-guard.test.ts --reporter=dot` from `packages/db`: 8 passed.
- `npm run typecheck --workspace @symphony/db`: passed.
- `npm run verify:phase1:contracts`: 113 passed; feature sync, runtime mode, tenant inventory, and 46-node dependency graph checks passed.
- WP1.5 restricted-role RLS integration test, loaded from root `.env` and `.env.local`: 5 passed.
- `npm run verify:wp4.2`: passed on a temporary PostgreSQL 18 cluster after applying 48 migrations. Six transactional purge/reseed scenarios passed, including target-only deletion, session revocation/unlinking with token/CSRF/timestamp history preserved, rollback of target rows/session changes/audit, repeatability, conflict refusal, protected audit, and wrong-context RLS denial. The migration suite passed 19/19, including the forced-RLS session lookup regression, and the WP1.5 tenant RLS suite passed 5/5. The verifier removed the temporary cluster and reports zero destructive statements outside it.

Detailed disposable-cluster output is retained in `acceptance.log`; machine-readable counts and status are in `acceptance.json` and `wp4.1-preflight-current.json`.
