# REM-WP1.6 command registry trace

## Finding

The frozen REM-WP1.6 plan requires registered supported commands, strict payload/result schemas and authenticated application-route composition. D-23 reopens the bounded authority contracts to add `SetReconciliationTakeover`. The supported command path includes `GrantCapacity`, `RevokeCapacity`, `DelegateTaScope`, and the dedicated cooperative-scoped reconciliation takeover command. Generic capacity grants do not establish acting-officer status; an acting Chair/Vice may exercise grantor authority only when the persisted, source-backed appointment resolver establishes it.

BDD-AUD-004 remains owned by REM-WP1.4 and REM-WP1.7. It now uses the registered GrantCapacity path and proves encrypted stale-command preservation, current-authority access, takeover grant/read/revoke behavior, and post-revocation denial. WP1.6 cumulative acceptance includes the scenario but does not replace WP1.7 owner acceptance or WP2.3/WP2.4/WP2.6 exact evidence.

## Sources checked

- `Implementation-Plan-V4/implementation/WP1.6-REMEDIATION-IMPLEMENTATION-PLAN.md`, WP1.6-A step 3, WP1.6-C steps 4–8, and WP1.6-D step 1.
- `docs/phase1/API_CONTRACT.md`, Command API section: request type and schemaVersion identify a registered strict command; each supported command targets exactly one UUID aggregate.
- `Implementation-Plan-V4/02-decision-register.md`, D-23 bounded cooperative reconciliation takeover authority.
- `packages/contracts/src/capacity-delegation-command.ts`: strict command schemas and result types.
- `evidence/phase1/wp2.1/phase1-authorization-policy-matrix.json`: grantor policy rows.
- `evidence/phase1/wp2.3/capacity-delegation-command-contract.json`: mutation/persistence contract.
- `packages/domain/src/authz/policy-engine.ts`: policy action enforcement.
- `packages/domain/src/kernel/command-bus.ts`: transaction/receipt processing and trusted principal binding.
- `evidence/phase1/bdd-scenarios.json` and `evidence/phase1/bdd-work-package-map.json`: mandatory BDD-AUD-004 remains mapped to WP1.4/WP1.7.

## Closure condition

Close REM-WP1.6 only after its exact-candidate verifier confirms the cumulative mandatory Phase 1 run, separately mapped WP1.6 run, dependency ancestry, required unit/API/PostgreSQL/contract/architecture checks, and retained contemporaneous red evidence or an approved deviation. BDD-AUD-004 owner acceptance additionally requires clean-candidate mapped execution and the WP1.7 evidence record. D-23 reopens the policy, resolver, command, locking and access records; their prior gate passes do not cover this extension.
