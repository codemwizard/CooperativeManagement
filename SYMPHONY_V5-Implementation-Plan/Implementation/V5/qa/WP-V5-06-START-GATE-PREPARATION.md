# WP-V5-06 pre-implementation start-gate preparation

**Status:** Scope ownership reconciled. The Product Owner authorized an implementation-entry process exception for the local SeaweedFS configuration blocker. WP-V5-06 implementation is in progress; `V5-WP-START` remains not passed. See `evidence/v5/wp-v5-06/process-exception.md`.

## Current baseline

- Serial predecessor WP-V5-05 is accepted on candidate `3c49c409985bef4a0f6e22b3f1e2853a50adf979`; see `evidence/v5/wp-v5-05/candidate/exit-decision.md`.
- WP-V5-06 card: `work-packages/wp-v5-06-operations-finance-and-commercial-workflows.md`.
- Primary QA cards: O01, F01 and P01.
- The card lists `AT-048`, `AT-047`, `AT-072`, `AT-073`, `AT-053`, `AT-013`, `AT-033`, `AT-076`, `AT-074`, `AT-051`, `AT-077`, `AT-052`, `AT-009`, `AT-012`, and the WP-V5-06 finance slice of composite `AT-061`.
- The acceptance inventory assigns nine primary scenarios to WP-V5-06: `AT-013`, `AT-048`, `AT-051`, `AT-052`, `AT-053`, `AT-072`, `AT-073`, `AT-076`, `AT-077`. All nine have executable step bindings and pass the local API/PostgreSQL Cucumber run. AT-077 is implemented on the current feature candidate; this does not pass `V5-WP-START` or close WP-V5-06.
- `tools/ci/gate-manifests/v5-wp-06.json` records the reconciled nine-scenario scope and implementation-entry exception; `V5-WP-START` remains not ready until its evidence requirements are met.
- Current Stage 0 record: [WP-V5-06-STAGE0-BASELINE.md](../../../../docs/agent-bootstrap/v5-reconciliation/WP-V5-06-STAGE0-BASELINE.md).
- Scope reconciliation: `wp-v5-06-scope-reconciliation.json`. It preserves all nine inventory owners, accounts for the five supporting references and the AT-061 composite, and defers AT-089/090 outside pilot acceptance.

## Required preparation sequence

1. Scope reconciliation is recorded in `wp-v5-06-scope-reconciliation.json`. Preserve its nine primary scenarios. Keep `AT-047`, `AT-009`, `AT-012`, `AT-033` and `AT-074` supporting under their current owners. Keep `AT-061` as the parent composite with the WP06 finance contribution represented by AT-013.
2. AT-077 remains primary under O01. Its behavior contract must cover canonical input issue, inventory lot/item, production cycle and plot references, tenant-scoped relations, exact evidence versions, quantity/area reconciliation and append-only corrections. AT-089/090 are deferred outside the current pilot acceptance scope and must not enter the manifest without a later recorded scope disposition.
3. Create `tools/ci/gate-manifests/v5-wp-06.json` only after scope ownership is reconciled. Include every WP-owned inventory scenario exactly once, explicit support/composite accounting, scenario contracts, one expected-red behavior scenario, expected signature, test boundary, non-BDD checks, durable evidence configuration and a WP06-specific hosted snapshot namespace.
4. Add scenario-specific executable step bindings and update the feature/step-definition map, inventory, runner wiring and WP06 scope verifier. Run Cucumber dry-run to confirm bindings; do not count dry-run as behavioral evidence.
5. On an isolated test PostgreSQL setup, run exactly one test-only expected-red scenario and accept only the declared product behavior assertion failure. Infrastructure, setup, skipped/undefined steps, or unrelated failures are not expected-red evidence. Upload and retrieve the evidence through the configured store and verify hashes.
6. Run the WP06 pre-start verification and hosted `V5-WP-START` on a WP06 feature branch. Start implementation only after the gate passes. Preserve the accepted WP-V5-05 evidence and all user-owned untracked directories.

## Current blockers to a passing start gate

1. No accepted WP-V5-06 expected-red evidence pointer or hosted snapshot exists because local durable upload is blocked by SeaweedFS low-disk mode.
2. No passing WP-V5-06 pre-start verifier or hosted start-gate evidence exists.

The former scope mismatch is resolved in the scope reconciliation and WP card; the gate must keep those ownership assertions under validation. All nine scenarios have Cucumber bindings and the current dry-run maps 54 steps (all skipped; no behavior executed). The WP06 expected-red test ran against the actual API server and isolated PostgreSQL; it produced exactly the declared AT-051 HTTP 404 behavior failure. The evidence finalizer could not upload the report: local SeaweedFS returned S3 HTTP 500 because its data directory has 1.63 GiB free, below the 2.88 GiB low-disk recovery threshold. The local result is retained under ignored `artifacts/v5/wp-v5-06/expected-red/` for diagnosis only; it is not accepted durable evidence. Do not lower the storage threshold or classify this upload failure as an expected-red pass.

The Product Owner has waived this configuration issue as an implementation-entry blocker. Implementation may proceed under the explicit limits in `evidence/v5/wp-v5-06/process-exception.md`. AT-013, AT-051, AT-052 and AT-053 now pass locally, which invalidates the test-only expected-red baseline; do not rerun it as an expected-red gate. AT-077 now also passes its local API/PostgreSQL acceptance. The original expected-red local result remains diagnostic only. Obtain durable candidate-bound green evidence after the store is writable, then retrieve and hash-verify the pointer before closeout. The start gate itself remains not passed.

## Migration review note

The external slice names migrations `0091` and `0092`, but the active migration chain already contains `0093`–`0104`, including accepted WP-V5-01, WP-V5-04 and WP-V5-05 work. Do not import those external migration files or renumber them. Review their schema ideas against the active domain tables, migration ordering, tenant keys, RLS, correction policy, test replay and AT-077 contract; any WP06 migration must use the next valid active sequence after that review.

The Product Owner authorized implementation entry under the documented process exception; this document records no passing start gate. On the current candidate, the verifier completed scope, binding, inventory, runner, CI-manifest, process-doc and typecheck checks but reported `V5-WP-START` not ready because development SeaweedFS credentials were not loaded in the verifier process.
