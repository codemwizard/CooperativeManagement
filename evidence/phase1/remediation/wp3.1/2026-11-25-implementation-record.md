# WP3.1 implementation and acceptance run — 2026-11-25

## Scope

Implemented the D-24 minimum authenticated member add/edit API path. Tenant and actor identity come only from the trusted session. Member creation requires an active enrolment, same-tenant cooperative/person, active consent and test-mode identifier validation. The database path uses a pending-only `SECURITY DEFINER` function owned by the existing no-login `symphony_outbox_writer`; the application role has `EXECUTE` on that function but no direct membership table DML. Names and identifiers are persisted through the existing encrypted identifier provider/repository. The event stores only the tenant pseudonym. The API response is a fixed allowlist and the route does not expose a verify operation.

No member collection/read endpoint was added: D-24 does not authorize one. BDD-PRV-006 verification is the tenant-scoped integration read-after-write assertion. The separate institutional workspace-context response test proves its exact field allowlist and fails closed on nested member-PII canaries.

## Test-first evidence

- Existing route/API contract was tested before the WP3.1 route existed; the retained red result is recorded in `2026-11-25-red-test.md`.
- Added a test-mode member API assertion for a real-looking NRC. Before the route guard, the focused API test failed as expected: expected HTTP 422, received 201. After wiring `DataModeGuard` into the production member route, the focused test passed.
- The first live BDD run exposed a database authorization failure (`42501`, `permission denied for table users`) in the constrained membership function. The fix gave the no-login function owner tenant-scoped `SELECT` on `users` and added the actual grant/admission contract to the RLS integration test. No direct application membership INSERT grant was added.

## Passing checks on implementation worktree

| Check | Result |
| --- | --- |
| `npm run test:bdd:wp3.1` | Passed: BDD-PRV-006 plus all four BDD-PRV-009 examples; 5 scenarios, 31 steps |
| `npm run test:bdd:wp3.2` | Passed: 2 scenarios, 15 steps |
| `npm run test:api --workspace @symphony/api` | Passed: 35 tests passed, 1 skipped; includes WP5.3 PostgreSQL integration |
| `npm run test:db:isolated` | Passed: 16 files, 92 tests; includes tenant RLS, WP2.6 frozen-authority and WP3.2 persistence tests |
| `npm run typecheck:v4` | Passed for domain, contracts, DB, testkit, API and workspace |
| `npm run verify:phase1:contracts` | Passed: 112 tests; feature sync, 46-node dependency graph and Phase 1 gate manifest valid |
| `npm run verify:arch` | Passed: 200 modules / 476 dependencies, no violations |
| `npm run verify:trace` | Passed: all 32 hard non-WIP scenarios have step definitions |

The earlier full API run failed before the test migration role had temporary `SET` membership on `symphony_outbox_writer`. The WP5.3 isolated migration harness now grants that membership only around its migration subprocess and revokes it in `finally`; the full API suite then passed. This is test setup only and does not alter application role grants.

## Candidate binding

This worktree contained unrelated previously modified WP3.2/review evidence, so these local passes are not yet an exact-clean-checkout acceptance. The implementation commit SHA and a repeat BDD run from a clean exact-SHA checkout must be recorded in the task evidence before WP3.1 is marked accepted. Raw current BDD output is in `live-bdd/`.
