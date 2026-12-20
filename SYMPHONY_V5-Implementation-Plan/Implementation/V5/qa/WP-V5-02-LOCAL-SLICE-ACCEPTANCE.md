# WP-V5-02 local slice acceptance record

**Date:** 20 December 2026  
**Environment:** Local synthetic test data; PostgreSQL 18 with PostGIS 3.7  
**Status:** **WP-V5-02 DEVELOPMENT EXIT ACCEPTED / CLOSED.** The independent review and signed owner exit decision are recorded in `evidence/v5/wp-v5-02/`. Push workflow run `50577572455` and PR workflow run `50577575502` both passed on candidate `7d2cf1ea63ae0550f7d1c7c9b568c06a6f396dbe`, including WP-V5-02 start and behavior, restricted-role DB integration, Phase 0, legacy E2E and Phase 1 behavior regression. PB-01 and specialist policy decisions remain pre-live activation constraints; downstream slices remain assigned to WP-V5-03/06/07.

## WP-owned composite slices

The integration test `apps/api/src/__tests__/site-geography.postgres.integration.test.ts` exercises the Postgres repository against the configured PostgreSQL 18/PostGIS 3.7 test database.

- **AT-061 / GEO:** one site is associated with two projects through distinct project-site rows and distinct authority records. The test writes separate funding arrangements and verifies two project IDs, two funding sources, and two associations for the shared site.
- **AT-079 / LIFECYCLE:** one project executes `planned → active → paused → active → completed → closed`. The test rejects pause from planned and resume after closed; verifies five append-only lifecycle versions and five policy versions; and confirms lifecycle events, site association, authority, and eligibility evidence remain persisted. A separate planned project cancels to terminal `cancelled`; activation after cancellation is rejected.
- **DOM-010 / AT-059 threshold matrix:** nine cases pass: disconnected below-threshold parcels fail; one qualifying contiguous holding passes; activity hubs are excluded; a contiguous documented lease extension passes; a qualifying standalone lease passes; a remote lease is excluded; overlap is unioned once; a qualifying core remains eligible despite a separate small disconnected core parcel; and one qualifying site can serve two projects under separate use authorities.
- **Threshold policy:** version 2 is the sourced/effective-dated default 5 ha policy matching PB-02 (CLOSED). Version 1 remains in history as the earlier provisional synthetic policy. Legal authority sufficiency remains controlled separately by PB-01.
- **AT-061 / ASSIGNMENT-ALLOCATION and FINANCE-OPERATIONS:** shared asset/cost allocation, activity attribution, budget, assets, outcomes, and integrated project access are not asserted by this WP-V5-02 test. Those slices remain with WP-V5-03 and WP-V5-06 as recorded in the carry-forward register.
- **AT-079 / ACCESS:** assignment, access-policy enforcement, and integrated closure behavior remain with WP-V5-03. This test covers only the WP-V5-02 lifecycle slice.

## Executed command and result

From `apps/api`:

```powershell
node --env-file-if-exists=../../.env.local --env-file-if-exists=../../.env ../../node_modules/vitest/vitest.mjs run src/__tests__/site-geography.postgres.integration.test.ts --reporter=verbose
```

Result: **1 test file passed, 1 test passed**. The test uses synthetic tenants and site geometry. It does not approve the current lifecycle transition table for live use.

The seven primary Cucumber scenarios are recorded in `artifacts/v5/bdd/WP-V5-02/cucumber-report.json` (7 scenarios, 42 steps passed, zero skipped). The local `V5-WP-START` preflight passed after loading the local CI development identity; SeaweedFS retrieval and accepted expected-red pointer hash verification passed. The original hosted start check passed in run `50526759902` on start-gate candidate `25aa504fd4d6353db45e0c146bd1d62cc89b17be`. The first full hosted candidate `7fa8135c40ad744a578b097885047990d95027f9` passed the WP-specific checks but exposed restricted-role DB and Phase 1 regression failures. Inspection of the retained failure logs showed that Phase 1 isolated databases lacked administrator-provisioned PostGIS. `tools/provision_test_postgis.mjs` now provisions and verifies PostGIS 3.7 before migrations in each isolated Phase 1 harness. Final hosted runs `50577572455` (push) and `50577575502` (PR) passed all active required jobs on exact candidate `7d2cf1ea63ae0550f7d1c7c9b568c06a6f396dbe`, including both WP-specific checks, restricted-role database integration and Phase 1 regression. Independent review and signed owner exit decision accept development exit on recorded candidate `b5450b84a4b97d6f9563ff3e85105bc0bf935e35`; see the review and decision records. Downstream composite slices and specialist/live activation decisions remain separately tracked.

## Regression and verifier results

- `npm run test:db:isolated`: 21 files passed, 117 tests passed, 6 skipped.
- `npm run test:db:migrations`: 3 files passed, 22 tests passed.
- WP-V5-02 focused API/PostGIS/route/geometry tests: 3 files passed, 12 tests passed.
- `npm run test:api --workspace @symphony/api`: 16 files passed, 74 tests passed, 5 skipped.
- `npm run test:unit --workspace @symphony/domain`: 23 files passed, 265 tests passed.
- WP scope, step-definition dry run, inventory, runner wiring, process docs, evidence policy, decision tracker and WP-start preflight passed.

## Open WP decisions

The former WP02-DEC-02 entry duplicated PB-02, which the PRS marks CLOSED; its tested implementation evidence is now recorded in the canonical decision tracker. WP02-DEC-01, 03, 04, 05 and 06 remain subject to their named Product Owner, architecture, policy and specialist decision owners. Tests do not close the separate legal authority, water/responsibility, lifecycle-policy or geospatial precision decisions.
