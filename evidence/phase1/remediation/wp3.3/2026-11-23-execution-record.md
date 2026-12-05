# REM-WP3.3 execution record — 2026-11-23

Candidate context: HEAD `d9794cb6302a48857799c8e6ee312bfea0b9e285`; working tree is dirty. This is partial progress, not task acceptance.

## Scope trace

`docs/phase1/PRIVACY_CONTROL_CONTRACT.md` §§1 and 3 authorize only `consent_records.person_id`, `purpose`, `lawful_basis`, `granted_at`, `evidence_ref`, and nullable `withdrawn_at` for BDD-PRV-001/002. Tenant comes from the owning `persons` row and its existing forced RLS policy. Existing migrations already provide those fields and app-role grants, so no migration is needed. `method` in the in-memory domain service is not a persisted contract field. Legal-obligation facts cannot be withdrawn as consent. Withdrawal time itself starts retention evaluation; there is no approved scheduler or numeric retention duration.

## Red/green evidence

- Red: the first `npm run test:db --workspace @symphony/db -- src/__tests__/postgres-consent-repository.integration.test.ts` run failed because `PostgresConsentRepository` did not exist.
- Green: with `.env.local` and `.env` loaded without printing values, the same command passed: 1 test. It used the restricted `symphony_app` role and admin fixture role against the isolated configured test database. Assertions cover tenant isolation, persisted grant/evidence fields, withdrawal timestamp, concurrent withdrawal serialization/idempotent refusal, and legal-obligation refusal.
- `npm run typecheck --workspace @symphony/db` — passed.
- `npm run verify:trace` — passed after dependency graph changes.

## Current limits

`PostgresConsentRepository` is now available in `packages/db/src/repositories/postgres-consent-repository.ts`; integration coverage is `packages/db/src/__tests__/postgres-consent-repository.integration.test.ts`. The existing `ConsentService` remains in-memory and is not wired to an authenticated API route. BDD-PRV-001 and BDD-PRV-002 therefore remain unaccepted. Product integration must use authenticated server-derived actor/tenant context and must ensure consent check and PII write share one transaction; a standalone precheck would have a withdrawal race. The current integration proves the repository boundary only.

The approved member API decision D-24 is recorded in `Implementation-Plan-V4/02-decision-register.md`. The dependency graph now requires WP3.3 before WP3.2 and WP3.2/WP3.3 before WP3.1.

## Additional authorization and API validation

- Grant API calls now require a current open `enrolment_sessions` row for the authenticated actor and target organization.
- Withdrawal API calls require a current `user_person_links` row for the authenticated actor and target person.
- Caller-supplied tenant/actor values are rejected by the strict request schema; the API derives both from the persisted session.
- The check endpoint was removed; no public consent-inspection/read API is added. `hasActiveInTransaction` is available for the WP3.2 member operation to check consent and write member PII in one transaction.
- API focused tests passed: 2 files / 2 tests, including a PostgreSQL-backed API path under the restricted app role. The full API package run passed 10 files / 38 tests after the isolated WP5.3 test fixture received a temporary migrator `SET ROLE` grant, revoked during cleanup.
- `npm run typecheck:v4`, `npm run verify:arch`, and `npm run verify:trace` passed after route/repository integration. These checks will be rerun as the candidate changes.

BDD-PRV-001/002 ownership was moved to REM-WP3.2 because their frozen scenarios exercise member add/withdraw processing as well as persisted consent. The map now requires the authenticated member API plus PostgreSQL and uses REM-WP3.3 as its prerequisite. Those BDDs remain open until WP3.2 implements the atomic consent-gated member operation.

## Final local gates for this task boundary

- Full PostgreSQL database package, run with `run-db-suite.mjs` temporarily granting and then revoking the isolated migration role membership: 16 files / 96 tests passed. Full output: `full-db-suite.log`.
- Full API package, with `.env.local` and `.env` loaded without printing values: 10 files / 38 tests passed. Full output: `full-api-suite.log`.
- `npm run typecheck:v4` — passed.
- `npm run verify:arch` — passed (195 modules / 452 dependencies).
- `npm run verify:trace` — passed.
- `npm run verify:phase1:contracts` — passed (112 tests; 46-task graph acyclic; BDD/manifest references resolve).

The first unbootstrapped full DB run failed because the local migration role could not `SET ROLE symphony_outbox_writer`; later test failures cascaded from migration 0013 not applying. The project test bootstrap utility now grants that membership only while the isolated DB suite runs and revokes it in `finally`; the successful rerun is retained. The first full API run exposed a Zod discriminated-union registration failure in the new route; the suite failed 3 files / 1 test and passed after changing to a regular union.

The API route and repository have no separate durable audit/event record for consent transitions. The accepted minimum schema has no actor/method columns; actor authority is checked from server-side persisted context, and no new audit or event schema was invented. BDD-PRV-001/002 remain assigned to WP3.2 until the atomic member operation is implemented and run against the actual path.
