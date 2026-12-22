# WP-V5-03 Local Acceptance Record

**Status:** All eight primary scenarios pass locally and the full shared Phase 0/Phase 1 gate passes on the current worktree. This is local development evidence, not hosted acceptance, independent review or owner acceptance.

**Branch:** `codex/phase2/wp-v5-03-assignment-contribution-scope-and-activity-attribution`  
**Base commit:** `cb32b06db7de328c95c69b717a9972876870b7dd`  
**Worktree:** Implementation is recorded in the local candidate commit; hosted checks are pending.

## Primary scenario run

The mapped WP-V5-03 Cucumber runner selected `AT-009`, `AT-010`, `AT-012`, `AT-026`, `AT-032`, `AT-033`, `AT-034` and `AT-035`.

- Result: 8 passed, 0 failed, 0 skipped.
- Structured report: `artifacts/v5/bdd/WP-V5-03/closeout-final.json`.
- Raw log: `artifacts/v5/bdd/WP-V5-03/closeout-final.raw.log`.

AT-033 composes activity attribution and shared-cost allocation: member contributions and site quantities each total 10 kg; project cost lines total USD 100; an incomplete allocation is rejected with its USD 5 residual shown. AT-035 covers accepted offline sync idempotency, revoked-assignment quarantine, immutable submission retention, no material write on rejection, cross-actor/cross-tenant denial, and rejection of a reused command ID with a changed payload.

## Regression and persistence checks

- `npm run db:migrate:test`: migration `0078_wp_v5_03_offline_command_payload_binding.sql` applied after preserving legacy synthetic offline rows; test schema is current through 0078.
- API full suite: 74 passed, 7 skipped under suite skip conditions; the WP-V5-03 PostgreSQL integration files were run separately and passed.
- Domain unit suite: 278 passed.
- PostgreSQL activity/scope and shared-allocation integration files: 2 passed, including accepted offline retry, conflicting-payload rejection, tenant isolation, receipt RLS/forced-RLS and no update/delete privileges.
- API TypeScript check passed.
- `verify:v5:inventory`, `verify:v5:wp03-scope`, `verify:v5:runner-wiring`, `verify:process-docs`, `verify:ci-manifests`, `verify:workflow-routing` and `git diff --check` passed.
- `V5_WP_ID=WP-V5-03 npm run verify:v5:wp-step-definitions` passed its dry run (8 scenarios/41 steps discovered; all skipped by design). The mapped eight-scenario behavior run above executed and passed separately.
- `npm run verify:phase2:shared` passed after updating the migrated-table inventory, legacy purge preservation policy, and V5 process contract tests for WP-V5-03. Its Phase 1 regression passed 35/35 mandatory behavior scenarios, the legacy E2E suite passed 35/35, and the aggregate legacy unit suite passed 421 with 1 approved skip. Phase 0 domain suite passed 278/278; migration suite passed 22/22. The shared gate is not a WP-V5-03 exit approval.
- `verify:v5:inventory`, `verify:v5:wp03-scope`, `verify:v5:runner-wiring`, `verify:process-docs`, `verify:ci-manifests`, `verify:workflow-routing`, and `git diff --check` passed.

## Remaining acceptance boundary

The WP-V5-03 primary scenarios are locally implemented and passing. AT-061 and AT-079 remain non-executable composite parents: AT-061 still needs the WP-V5-02 geography/funding and WP-V5-06 finance/budget slices; AT-079 still needs the WP-V5-02 lifecycle slice integrated with assignment/access behavior. Hosted acceptance, evidence retrieval, independent review and owner development-exit acceptance remain outstanding. The Phase 1 purge matrix explicitly preserves WP-V5-03 tables until a later WP defines and reviews tenant-safe deletion semantics.
