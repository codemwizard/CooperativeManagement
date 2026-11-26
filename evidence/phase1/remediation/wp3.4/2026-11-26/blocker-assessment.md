# REM-WP3.4 blocker assessment — 2026-11-26

## Predecessors

- REM-WP0.11 runtime matrix is recorded as passed in `evidence/phase1/tasks.json` at `f1fa5f9413747c0ac3cbd73413179101d33f653e`.
- REM-WP3.2 is accepted on exact candidate `cb28de2d0516655f5ba47c4c3b5638a98c008f8e`; see `evidence/phase1/wp3.2/task-evidence.json`.

## Implementation facts established

- The runtime matrix selects `ephemeral-test` for test, `development-demo` for demo, and managed/production key providers for real-data staging/production. No real-data or production profile has been started as part of this work.
- `LocalDevKeyProvider` reports `not_for_production`. Its `deleteKey` implementation inserts a key reference into an in-memory `Set`; that state is lost on process restart. The focused characterization test proves a new provider instance with the same test root key can decrypt the prior ciphertext. The test also proves an unrelated subject remains decryptable.
- `OpenBaoIdentifierKeyProvider` encrypts under one configured Transit key name and binds `keyRef` as associated data. It has no subject-key creation/deletion contract; deleting that configured Transit key would affect all ciphertext using it. The dev OpenBao instance used by BDD is not production custody.
- BDD-PRV-007 is currently implemented in `packages/testkit/src/step-definitions/privacy-steps.ts` with in-memory `TransactionFact`, `RetentionPolicy`, and `LocalDevKeyProvider`; it does not exercise persistence.
- No contribution/transaction-fact repository or table exists in the current application code/migrations. The current DB contains `domain_events` and the policy table `retention_policies`, but no contribution fact product path. The privacy-field map describes the intended retained fact and conflict state; it does not specify a current contribution entity schema or API.

## Why WP3.4 cannot close yet

The frozen owner map requires BDD-PRV-007 to use a retention/key-provider lifecycle integration with a persistent pseudonymous transaction fact and forbids an in-memory substitute. The existing local provider cannot prove deletion across restart, and the OpenBao identifier adapter does not provide per-subject destruction. A persistent transaction-fact product model is also absent. Adding a contribution table/route or per-subject key store without an accepted field/authority/retention contract would invent product schema, which the implementation plan explicitly forbids when the current entity model cannot satisfy the accepted contract.

No lifecycle implementation or acceptance status is claimed. The focused test is characterization evidence only.

## Decision needed to resume

Authorize a bounded product-model extension that defines the minimum pseudonymous contribution fact, its authorized write/read path, and a per-subject key lifecycle/tombstone boundary for test-mode integration; or direct a contract/BDD ownership amendment that keeps the frozen PRV-007 requirement but changes which existing persisted fact and provider path it exercises. The current accepted plan does not decide either schema/API boundary.
