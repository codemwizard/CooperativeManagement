# WP-V5-06 pre-implementation start-gate preparation

**Status:** Cleared to prepare the gate after WP-V5-05 development exit acceptance. `V5-WP-START` has not passed for WP-V5-06; implementation remains held.

## Current baseline

- Serial predecessor WP-V5-05 is accepted on candidate `3c49c409985bef4a0f6e22b3f1e2853a50adf979`; see `evidence/v5/wp-v5-05/candidate/exit-decision.md`.
- WP-V5-06 card: `work-packages/wp-v5-06-operations-finance-and-commercial-workflows.md`.
- Primary QA cards: O01, F01 and P01.
- The card lists `AT-048`, `AT-047`, `AT-072`, `AT-073`, `AT-053`, `AT-013`, `AT-033`, `AT-076`, `AT-074`, `AT-051`, `AT-077`, `AT-052`, `AT-009`, `AT-012`, and the WP-V5-06 finance slice of composite `AT-061`.
- The acceptance inventory currently assigns nine primary scenarios to WP-V5-06: `AT-013`, `AT-048`, `AT-051`, `AT-052`, `AT-053`, `AT-072`, `AT-073`, `AT-076`, `AT-077`. All nine are `NOT_IMPLEMENTED` / `NOT_EXECUTABLE`, with no step-definition paths.
- `tools/ci/gate-manifests/v5-wp-06.json` does not exist.

## Required preparation sequence

1. Reconcile every scenario named on the WP card against the active PRS, inventory, feature files, QA-card owner and existing WP manifests. Record which are WP-V5-06 primary, cross-WP composite slices, or supporting scenarios owned elsewhere. In particular resolve `AT-047`, `AT-009`, `AT-012`, `AT-033`, `AT-074` and `AT-061` explicitly; do not move primary ownership to make the manifest pass.
2. Reconcile WP-V5-06 scope with approved carry-forwards `AT-077`, `AT-089` and `AT-090`. For AT-089/090, record the current scope decision and exact requirement/evidence contracts before adding them to gate scope. Keep `AT-077` primary under O01 and ensure the test contract covers canonical source records, tenant-scoped relations, quantity/area reconciliation and correction history. The external partial implementation proposal is not acceptance evidence.
3. Create `tools/ci/gate-manifests/v5-wp-06.json` only after scope ownership is reconciled. Include every WP-owned inventory scenario exactly once, explicit support/composite accounting, scenario contracts, one expected-red behavior scenario, expected signature, test boundary, non-BDD checks, durable evidence configuration and a WP06-specific hosted snapshot namespace.
4. Add scenario-specific executable step bindings and update the feature/step-definition map, inventory, runner wiring and WP06 scope verifier. Run Cucumber dry-run to confirm bindings; do not count dry-run as behavioral evidence.
5. On an isolated test PostgreSQL setup, run exactly one test-only expected-red scenario and accept only the declared product behavior assertion failure. Infrastructure, setup, skipped/undefined steps, or unrelated failures are not expected-red evidence. Upload and retrieve the evidence through the configured store and verify hashes.
6. Run the WP06 pre-start verification and hosted `V5-WP-START` on a WP06 feature branch. Start implementation only after the gate passes. Preserve the accepted WP-V5-05 evidence and all user-owned untracked directories.

## Current blockers to a passing start gate

1. Missing WP-V5-06 gate manifest.
2. Scenario ownership/count mismatch between the 15 IDs listed in the WP card and the nine currently inventory-owned WP06 scenarios; the remaining card entries need explicit support/composite ownership dispositions.
3. No executable step bindings for the nine inventory-owned WP06 scenarios, so no valid expected-red behavior scenario can currently run.
4. No WP-V5-06 accepted test-only expected-red evidence pointer or hosted snapshot exists.

These are preparation tasks, not a denial of WP-V5-06 scope. This document records no passing start gate and no implementation authorization.
