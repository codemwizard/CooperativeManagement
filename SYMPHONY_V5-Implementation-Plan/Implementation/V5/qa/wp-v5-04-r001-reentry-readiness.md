# WP-V5-04 R001 accepted re-entry record

**Lifecycle:** `ACCEPTED` and exited under owner-authorized controlled re-entry R001 on frozen candidate `ac2b9ae4588277e1c58986e49d5aefac72b7538b`. This record supersedes the pre-start readiness checklist formerly stored at this path.

**Preserved predecessor:** WP-V5-04 accepted closeout candidate `41cc14a5f46016df9cae3e360dfdb4bb7a9ca7ae`; the AT-016 exception remains under CF-EG-09. R001 layers remediation over that closeout and does not amend its signed evidence.

## R001 gate state

- Owner authorization and AT-086/087 plus CF-EG-01–06 reconciliation are recorded in `evidence/v5/wp-v5-04/re-entry/r001/`.
- The test-only AT-086 expected-red failed on its declared behavior assertion. Its report, result, summary and pointer were uploaded and retrieved with digest verification. The R001 manifest records the exact evidence hashes.
- The R001 start gate passed and reran its declared regression commands before implementation.
- Product implementation is in `tools/ci/re-entry-manifests/wp-v5-04-r001.json` under `implementation_candidate_paths`.
- All 11 executable WP-V5-04 Cucumber scenarios pass against the isolated PostgreSQL test database and local SeaweedFS. AT-016 remains the separate approved CF-EG-09 exception. AT-086 covers resumable chunks, idempotency, conflicting writes, server digest, mismatch quarantine, immutable version registration and custody records. AT-087 covers exact active mandate scope, altered scope denial, expiry, revocation and append-only decision audit.
- The five R001 tenant tables are now recorded in the active tenant and purge inventories. The frozen WP1.5 policy manifest remains unchanged; a separate R001 policy overlay and the expanded restricted-role integration check cover exact RLS expressions, policy roles and grants. Migration `0100_wp_v5_04_r001_tenant_policy_inventory_alignment.sql` applies the canonical admission policy names and includes the migration owner under forced RLS.
- The full isolated PostgreSQL database gate passes: 21 test files passed, 1 skipped; 117 tests passed, 6 skipped. The full WP-V5-04 runner and focused R001 runner also pass against local PostgreSQL and SeaweedFS (11/11 WP04 scenarios; 2/2 R001 scenarios).
- API typecheck passes. The API suite passes 22 files, with 80 tests passed and 1 skipped; the phase-routing suite passes 51 tests. V5 inventory, WP-V5-04 scope, runner wiring, CI manifests, process docs, bootstrap and R001 manifest validators pass.
- Independent Architecture & QA review is recorded in `evidence/v5/wp-v5-04/re-entry/r001/review-record.md`. The Product Owner accepted R001 in `evidence/v5/wp-v5-04/re-entry/r001/exit-decision.md` on the frozen candidate above.

## Next gates

**Historical handoff at WP-V5-04 R001 exit:** WP-V5-05 was next and held pending its own start gate. That gate and WP-V5-05 implementation have since completed; Product Owner accepted its development exit on 2026-12-31 for candidate `3c49c409985bef4a0f6e22b3f1e2853a50adf979` after independent review and hosted CI run `52878360961`.

**Current successor handoff:** WP-V5-06 is next and cleared for scope reconciliation and its own pre-implementation start gate. See [WP-V5-06 start-gate preparation](WP-V5-06-START-GATE-PREPARATION.md). WP-V5-06 implementation remains held until that gate passes. The AT-016 / CF-EG-09 exception remains unchanged.

The current scope and task-by-task CF-EG-01–06 dispositions are in `evidence/v5/wp-v5-04/re-entry/r001/scope-reconciliation.json`; the executable contract is in `SYMPHONY_V5-Implementation-Plan/Implementation/V5/qa/features/e01_acceptance.feature`.
