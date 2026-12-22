# WP-V5-03 start-gate dry run

**Date:** 20 December 2026  
**Branch:** `codex/phase2/wp-v5-03-assignment-contribution-scope-and-activity-attribution`  
**Base:** local `main` at `eec90a1` (WP-V5-02 implementation and accepted exit are present)  
**Disposition:** `V5-WP-START` is resolved for candidate `8faab1087d92bed382eb0e7eb43bbc93c7bc46b9`. Hosted run `50670657634` reported the V5 WP start job successful. AT-010 produced exactly the declared single behavior assertion failure; report/result/summary were uploaded to SeaweedFS and read back with matching SHA-256 digests. No WP-V5-03 product behavior was changed.

## Dry-run findings

| Check | Result | Evidence / implication |
|---|---|---|
| Predecessor | Pass | Local `main` contains WP-V5-02 closeout commit `d8a314d`; the owner exit decision clears WP-V5-03 in serial order. |
| Branch routing | Pass | `phase2-v5-product-wp` matches the current branch and resolves `v5-wp-03`. |
| Acceptance inventory | Pass for source accounting | Eight scenarios are owned by WP-V5-03 and are still `NOT_EXECUTABLE` / `NOT_IMPLEMENTED`. |
| WP card ownership | Correction required | The old acceptance list mixed WP-V5-00/01 scenarios with WP-V5-03 scenarios. The card now identifies eight primary scenarios, predecessor support scenarios, and AT-061/AT-079 composite slices separately. |
| Start-gate manifest | Local checks pass | `tools/ci/gate-manifests/v5-wp-03.json` declares all eight primary scenarios and selects only AT-010 for expected-red. The hosted fixture is hash pinned and local validators pass. |
| Step-definition dry run | Pass for gate stage | AT-010 is bound to the real API server boundary in a dedicated test-only file. The other seven remain intentionally unbound and must be added before full WP acceptance. |
| Hosted CI route | Pass | Run `50670657634` routed candidate `8faab1087d92bed382eb0e7eb43bbc93c7bc46b9`; the V5 WP start job concluded `success`. GitHub lists retained artifact `v5-wp-start-preflight-8faab1087d92bed382eb0e7eb43bbc93c7bc46b9`. Its archive requires authenticated GitHub access, unavailable in this session, so only run/job metadata was independently read. |
| Local test services | Pass for expected-red | SeaweedFS S3 is reachable on loopback, owner initialization verified both buckets, CI identity can access the candidate bucket, and free space was about 5.1 GB at verification. The expected-red upload/read-back succeeded. The hosted workflow provisions its own isolated PostgreSQL/PostGIS test service. |

## Scenario matrix to carry into the manifest and tests

| Primary scenario | Required observable behavior | Negative/history boundary to test |
|---|---|---|
| AT-009 | One project activity can link multiple project-authorized sites and assigned members, with separately attributable location/member quantities and evidence. | An unassigned member or unlinked location cannot be attached; tenant and project IDs come from authorized context. |
| AT-010 | A shared source activity/resource is recorded once and has explicit allocation lines across projects whose amounts/quantities reconcile to the source. | Duplicate source event rejected; allocation adjustment creates a new version and preserves the original. |
| AT-012 | Activity location must be within the project’s authorized site/area set for the activity’s effective time. | Reject unlinked or out-of-scope location without partial activity/event writes. |
| AT-026 | An active assignment’s typed scope controls activity classes, record types, operations, locations and agreement basis; accepted actions record the scope version. | Deny out-of-scope and administrative operations, including cross-project and cross-tenant attempts. |
| AT-032 | Persist distinct location and participant links for activity across multiple sites/members, with the given quantities and evidence. | Reject a location outside project geography; do not conflate participant and site totals. |
| AT-033 | Allocation lines reconcile member/project/location contributions and shared costs to the source quantity or amount. | Unallocated residual remains visible; no silent rounding/drop or cross-project cost leakage. |
| AT-034 | Authorized scope change appends an immutable version with an effective time; each action resolves to the version effective when authorized. | Earlier version cannot be edited/deleted; reject overlapping or invalid effective intervals. |
| AT-035 | Offline command is reauthorized against current assignment/scope at sync. | If revoked or narrowed, quarantine/reject with reason and audit the original submission, with no material effect committed. |

AT-061’s WP-V5-03 slice covers shared allocation/activity separation for two projects sharing a site; it does not claim the WP-V5-06 distinct funding/budget slice. AT-079’s WP-V5-03 slice covers project-specific assignments/access and scope history; it does not re-open WP-V5-02’s accepted lifecycle slice.

## Anticipated contract decisions to pin before green acceptance

The PRS gives the required outcome, but tests need explicit defaults for these mechanics. Record the choices in the WP-V5-03 scope reconciliation and decision/evidence docs before product code changes:

1. **Attribution grain and units:** define whether each activity contribution row is keyed by activity × project × site/area × member × measure, and require explicit units/evidence per row.
2. **Allocation basis and arithmetic:** accept a declared basis on each allocation; use deterministic precision and residual handling so sum(lines) equals the source exactly. Money uses integer minor units; non-money quantities retain explicit units and a documented decimal scale. Do not silently invent equal allocation.
3. **Scope catalogue:** enumerate allowed action, record, activity-class, location and agreement-basis values; unknown values fail closed. Officer-only assignment/scope mutation and member operational capabilities must be distinct.
4. **Effective-time behavior:** use UTC instants, preserve append-only scope versions, and resolve actions against the version effective at authorization time. Explicitly decide whether future-effective changes are permitted in the test contract.
5. **Offline revocation:** use the PRS’s reject/quarantine option consistently. Proposed default: quarantine the submitted command with a machine-readable denial reason and immutable audit metadata; do not create activity or allocations.
6. **Shared source ownership:** define one tenant-local source activity/event ID, unique/idempotency behavior, and transaction rollback boundaries across source plus allocation lines.

These are implementation defaults for synthetic development. Any decision that would claim legal authority, live agreement sufficiency, or approved commercial allocation policy remains subject to its canonical owner decision.

## Gate resolution

1. **Complete:** reconciled eight primary scenarios/twelve requirements and supporting/composite slices in the card, scope JSON, manifest and inventory.
2. **Complete:** bound AT-010 to a synthetic authorized request at `POST /shared-allocations`; missing route returned 404 and failed only the declared behavior assertion.
3. **Complete for gate stage:** mapped AT-010 with implementation state `NOT_IMPLEMENTED`; all other seven WP03 scenarios remain not executable/not implemented. They must receive scenario-specific behavior bindings before full WP acceptance.
4. **Complete:** manifest records `EXPECTED_RED_ACCEPTED` / `NOT_STARTED`, C03/C06 ownership, all eight contracts, synthetic-only boundary and SeaweedFS policy.
5. **Complete locally:** WP03 scope, focused step-definition dry run, inventory, manifests, runner wiring, workflow routing and process contract checks pass.
6. **Complete locally:** uploaded expected-red artifacts to SeaweedFS, read them back and verified hashes; snapshot is pinned for hosted verification.
7. **Complete:** candidate `8faab1087d92bed382eb0e7eb43bbc93c7bc46b9` was pushed; hosted run `50670657634` passed the V5 WP start job. GitHub retained the preflight artifact listed above. Its contents could not be downloaded because artifact archives require authenticated GitHub access in this session. Product implementation remains not started and may proceed after this gate pass.

## Full WP-V5-03 implementation and exit sequence

After hosted `V5-WP-START` passes:

1. Freeze the accepted gate candidate and turn the eight scenario contracts into domain/API/PostgreSQL acceptance tests. Keep unit/domain invariants separate from route and persistence assertions.
2. Implement typed project access policies, project assignments, versioned contribution scopes and scope-aware authorization. Preserve cooperative ownership, project isolation, current scope version, officer/member role boundaries and idempotency.
3. Implement activity/project context, location and participant attribution, evidence links, and project geography checks. Reject unlinked sites/areas at the activity’s effective time without partial writes.
4. Implement one source activity/resource plus explicit multi-project allocation lines, deterministic exact reconciliation, duplicate-source protection and append-only adjustment history.
5. Implement offline command capture/replay with current-scope reauthorization, and rejected/quarantined audit records on revoked/narrowed assignment. Verify zero business effects on denial.
6. Add migrations and forced tenant RLS for activity, location, participant, contribution, scope and allocation records. Test with the restricted application role, including cross-tenant, cross-project, unauthorized officer/member and partial-write negatives.
7. Implement all eight primary scenarios and WP-owned AT-061/AT-079 slices as scenario-specific behavior tests against real application/API/database boundaries; do not promote composite parents to passed until all WPs are integrated.
8. Run WP-scoped Cucumber (8/8, zero skipped), domain unit tests, API tests/typecheck, clean migration replay, isolated DB/security tests, and the relevant Phase 0/Phase 1 regression and process/evidence/decision verifiers.
9. Run full local acceptance and hosted implementation acceptance on a frozen candidate. Retrieve and hash-verify the CI artifacts; reconcile any failures before review.
10. Complete independent review against the exact candidate, record accepted limitations/carry-forwards, obtain the owner’s exit decision, then update the card, traceability, status, sequence, manifest and successor handoff together. WP-V5-04 remains the next serial package after WP-V5-03 exit is accepted.
