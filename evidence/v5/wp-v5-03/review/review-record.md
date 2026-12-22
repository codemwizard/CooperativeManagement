# WP-V5-03 Independent Review Record

- **Work package:** WP-V5-03 — Assignment, contribution scope and activity attribution
- **Candidate SHA inspected:** `c9a4a19f9ff4f125ea0b232d838624e7fa1a6728` (`codex/phase2/wp-v5-03-assignment-contribution-scope-and-activity-attribution`, clean worktree)
- **Hosted CI verified SHA:** `cbaf2ce5294f8b6fe26f336fa892207a895cc7e3` (`CI-Results/WP-V5-03_CI/WP-V5-03-Closeout-PASS/`)
- **Reviewer & independence context:** Independent reviewer (Antigravity review session); did not author the WP-V5-03 implementation, migrations, or acceptance fixtures.
- **Review date:** 2026-12-22
- **Disposition:** `ACCEPTED`

---

## 1. Code & Architecture Inspection

Inspected the WP-V5-03 implementation in commit `c9a4a19f9ff4f125ea0b232d838624e7fa1a6728`:

- **Domain contracts (`packages/domain/src/projects/`):**
  - `contribution-scope.ts` & `activity-record.ts`: enforce all required typed dimensions (`projectId`, `activityClasses`, `recordTypes`, `operations`, `locationIds`, `agreementBases`, `restrictions`), canonical UTC instants, non-privilege of contribution scopes (`PRIVILEGED_OPERATION_NOT_GRANTED_BY_CONTRIBUTION_SCOPE`), and monotonic effective-time version resolution.
  - `shared-allocation.ts` & `shared-allocation-record.ts`: enforce `bigint` decimal arithmetic (2 decimal places for ISO 4217 currency units, 8 for non-currency units), exact reconciliation with visible residual, unique project lines, duplicate source event rejection, and append-only adjustment history with optimistic version checks.
- **API routes & PostgreSQL repositories (`apps/api/src/`):**
  - `routes/activities.ts` & `activity-repository.ts`: derive `tenantId` and `actorUserId` from `request.authSession`; validate payloads with strict Zod schemas; enforce `pg_advisory_xact_lock` on revisions and offline sync; verify project/site-area geography (`project_site_areas` + `project_sites`); reauthorize offline commands against current scope/assignment and immutably quarantine denied submissions; record append-only `domain_events` and `activity_revisions`.
  - `routes/shared-allocations.ts` & `shared-allocation-repository.ts`: enforce cooperative officer authority (`chairperson`, `vice_chairperson`, `secretary`) over all target cooperative projects, reject unallocated residuals (`422 UNALLOCATED_RESIDUAL`), reject duplicate source events (`409 CONFLICT`), and persist append-only `shared_allocation_versions` / `shared_allocation_lines`.
- **Database migrations (`migrations/0070`–`0078`):**
  - Enforce tenant-scoped composite foreign keys, money-precision `CHECK` constraints, forced tenant RLS (`app.tenant_id`), and `SELECT, INSERT` only grants (`REVOKE UPDATE, DELETE, TRUNCATE...`) for `symphony_app`.

---

## 2. Hosted CI & Local Commands Independently Verified

- **Hosted CI (`CI-Results/WP-V5-03_CI/WP-V5-03-Closeout-PASS/`, SHA `cbaf2ce5294f8b6fe26f336fa892207a895cc7e3`):**
  - `v5-wp-start-preflight`: verified expected-red snapshot (`ca83e10ff6722fc1e82f6012bdb4989f664401d85979744f831eea06b9a2187f`) and executed `WP-V5-03` BDD (**8/8 scenarios passed, 41/41 steps passed, 0 skipped**).
  - `phase1-regression`: all **15/15** `phase1-*.json` manifests exited `0`.
  - `verify-all-evidence`: **35/35** Playwright browser E2E tests passed.
  - `phase0-evidence`, `phase1-command-contract`, `wp1.5-db-evidence`: all retained.
- **Local verification on `c9a4a19`:**
  - `node --env-file-if-exists=.env.local --env-file-if-exists=.env tools/ci/v5-bdd-runner.mjs WP-V5-03`: **PASS** (8/8 scenarios, 41/41 steps, 0 skipped).
  - `vitest run src/__tests__/activity-scope.postgres.integration.test.ts src/__tests__/project-assignment.postgres.integration.test.ts src/__tests__/shared-allocation.postgres.integration.test.ts --reporter=verbose` (`@symphony/api` with `.env.local`): **PASS** (3 test files, 3 tests passed).
  - `npm run typecheck --workspace @symphony/api`: **PASS**.
  - `npm run test:unit --workspace @symphony/domain`: **PASS** (27 test files, 278 tests passed, 0 skipped).
  - `npm run test:db:migrations`: **PASS** (3 test files, 22 tests passed).
  - `npm run verify:v5:wp03-scope`, `verify:v5:wp-step-definitions -- WP-V5-03`, `verify:v5:inventory`, `verify:v5:runner-wiring`, `verify:v5:evidence`, `verify:v5:decisions`, `verify:process-docs`, and `test:phase-routing` (4 files, 45 tests): all **PASS**.

---

## 3. Findings, Exceptions, and Limitations

1. **Technical implementation & acceptance: PASS (no code defects found).**
   - All 8 primary WP-V5-03 scenarios, domain invariants, migrations `0070`–`0078`, PostgreSQL integration suites, and hosted CI checks are verified and passing.
   - `AT-061` and `AT-079` remain non-executable composite parents until integrated with `WP-V5-02` / `WP-V5-06` slices.

---

## 4. Disposition

- **Disposition:** `ACCEPTED` for **WP-V5-03 development exit**, clearing the predecessor dependency for **WP-V5-04** (and **WP-V5-06**'s WP-V5-03 dependency).
