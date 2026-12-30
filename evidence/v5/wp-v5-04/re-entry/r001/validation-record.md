# WP-V5-04 R001 local regression record

**Lifecycle:** R001 implementation in progress. This is local regression evidence for the current working candidate, not a frozen-candidate review or exit decision.

## Database migration and inventory remediation

- Applied `migrations/0100_wp_v5_04_r001_tenant_policy_inventory_alignment.sql` to the isolated `*_test` PostgreSQL database after migrations 0096–0099 were already present.
- The migration normalizes the five R001 admission policies to the repository’s `{table}_tenant_admission` names and includes the migration owner under forced RLS.
- Updated the active tenant inventory and policy matrix, added an R001-only policy overlay while preserving the frozen WP1.5 manifest, and classified the five tables as preserved outside the Phase 1 purge delete allowlist.
- `tools/run_migration_test_gate.mjs --full-db`: **PASS** — 21 test files passed, 1 skipped; 117 tests passed, 6 skipped. This includes exact migrated-table accounting, PostgreSQL policy-expression checks, owner/app-role admission checks, effective grants and purge inventory classification.

## WP-V5-04 behavior and API regression

- Full WP-V5-04 Cucumber runner against isolated PostgreSQL and local SeaweedFS: **PASS**, 11/11 executable scenarios. AT-016 remains the preserved owner-approved CF-EG-09 exception.
- Focused R001 Cucumber runner against isolated PostgreSQL and local SeaweedFS: **PASS**, 2/2 scenarios (AT-086 and AT-087).
- API typecheck: **PASS**.
- API suite against the configured local test environment: **PASS** — 22 test files passed, 1 skipped; 80 tests passed, 1 skipped.
- Phase-routing suite: **PASS** — 4 files, 51 tests.

## Process and inventory validators

The following checks passed on the current working tree: reconciliation bootstrap, V5 inventory, WP-V5-04 scope, runner wiring, CI manifests, process docs and R001 manifest validation.

R001 remains `IMPLEMENTING`. Freeze the exact candidate and publish/retrieve review evidence before independent Architecture/QA review and the owner exit decision.
