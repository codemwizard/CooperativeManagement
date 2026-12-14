# V5 Repository Baseline

**Repository source:** supplied `Prototype.zip` archive inspected for this revision. **Specification baseline:** BRD/PRS/SDD v1.6.

## Observed status

- The archive contains a substantial Phase 1 foundation (`apps/api`, `apps/workspace`, `packages/contracts`, `packages/db`, `packages/domain`, `packages/testkit`, migrations, feature files and Phase 1 evidence).
- The migration catalogue runs through Phase 1 migration `0049`.
- Migration `0048_wp6_3_institutional_read_scope.sql` implements a limited institutional read-scope projection with institution/cooperative scope constrained to the same `tenant_id`; it is not the V5 cross-tenant report/exchange model.
- The supplied snapshot does not contain the V5 many-to-many project/site/area/activity model or the V5 source-generated projection/package-import/remediation-return architecture.
- No V5 project/site dataset or implemented historical one-anchor project relationship was identified in the reviewed snapshot that would require preservation/backfill.

## Status classification

V5 implementation is `NOT_STARTED`. Do not use `NOT_ASSESSED`: that state applies only when V5 implementation has begun but the relevant code has not been reviewed. Do not claim clean install, migration replay, runtime test, migration safety or production readiness from static archive inspection alone.

## Implementation implication

Implement the V5 many-to-many model cleanly on the Phase 1 foundation. Do not add a compatibility layer, dual-write path, legacy one-to-many transition or data-preservation migration for non-existent V5 data. If a future repository snapshot contains V5 implementation, re-review the exact snapshot and document its commit/hash before deciding migration strategy.

## Evidence limitation

This is a static source/migration inspection. It is not a successful build, clean database migration replay, runtime integration test or QA acceptance. Those require explicit execution and evidence under WP-V5-00 and subsequent work packages.
