# V5 reconciliation — recorded owner disposition

**Status:** Recorded Product Owner disposition from this session. Controlled re-entry is authorized in the order below. This authorizes the re-entry route and predecessor priority; detailed architecture/QA contracts, scenario results, and WP exit decisions remain subject to their existing review gates.

## Purpose

The active baseline records WP-V5-04 development exit as accepted with approved exceptions and identifies WP-V5-05 as the next serial work package. The reconciliation inputs propose AT-084–AT-090 and additional AT-077 work. Before any post-exit code or canonical-scope change, the existing carry-forward and WP exit process requires a recorded disposition for the proposed WP-V5-01 and WP-V5-04 follow-ons and their effect on WP-V5-05.

## Proposed carry-forward entries

| Proposed item | Existing requirement mapping and QA | Proposed primary WP | Classification for review | Interim limit | Required evidence if accepted |
|---|---|---|---|---|---|
| AT-084 member self-service account/profile binding | FR-ID-012, FR-ID-015, FR-ONB-001, SEC-ACC-001; B01 | WP-V5-01 | Post-exit elaboration or gap; owner decides | No second tenant, person, or sole-proprietor enterprise is created by provisioning | Tenant/profile binding, revocation, membership/by-law checks, negative duplicate-entity cases, new candidate and review |
| AT-085 effective-dated authority | FR-ID-010, FR-ID-006, SEC-ACC-002; B03 | WP-V5-01 | Post-exit elaboration or gap; owner decides | No arbitrary relationship selection; unsupported, expired, future, revoked, disputed, or conflicting authority cannot silently authorize | Exact evidence-version linkage, effective-time/role evaluation, negative cases, new candidate and review |
| AT-086 evidence acquisition and offline synchronization | FR-EVD-001–003, FR-ID-012, NFR-OFF-001, NFR-REL-001; E01 | WP-V5-04 | Post-exit elaboration; controlled re-entry/follow-on decision required | Accepted originals remain immutable; quarantined/rejected uploads are not accepted or projected | Resumable/idempotent sync, quarantine, validation, server digest, append-only events, exact-version link, fresh regression and review |
| AT-087 evidence-version/action-scoped authority | FR-EVD-006, SEC-ACC-001/002/005; E01 | WP-V5-04 | Post-exit elaboration; controlled re-entry/follow-on decision required | Preserve distinction between observation, assisted capture, attestation, internal verification, and independent verification | Exact resource/version, tenant, action, purpose, scope, validity and revocation negatives; audit history; fresh regression and review |
| AT-088 reliable institutional exchange | FR-XCH-001–004, FR-TA-004, NFR-REL-001, NFR-OBS-001; X01 | WP-V5-07 (WP-V5-08 support) | Planned elaboration, not accepted implementation | No arbitrary source-row/SQL access; preserve provider-tenant and AT-016 ownership boundaries; no connector marketplace | Real dispatch, bounded retries, idempotency, dead-letter/telemetry, revocation and recipient acknowledgement with isolation tests |
| AT-089 reusable requirement-to-evidence mapping | FR-CMP-001–004/007, FR-XCH-001; P01 | WP-V5-06 per reconciliation routing | Requirement elaboration / implementation gap; scope approval required | No score, creditworthiness inference, certification claim, or lender approval prediction | Versioned criteria, exact evidence/version/assurance/freshness, applicability, gaps, limitations, repeatable assessment and evidence |
| AT-090 buyer instruction/production-quality comparison | FR-EXT-001, FR-OPS-007/008, FR-EVD-002; F01 | WP-V5-06 | Requirement elaboration; pilot scope decision required | Extraction remains draft until an authorized human confirms it; no inferred binding contract or buyer acceptance | Source passage/version, human confirmation, units/effective dates, distinct mismatch outcomes, evidence provenance and tests |
| AT-077 input-application genealogy | FR-OPS-003/004/007/008/009; O01 | WP-V5-06 | Partial implementation slice; completion remains unaccepted | No application inferred from issue; no unsupported stock decrement or verification; no silent overwrite | Canonical issue/lot/item/cycle/plot links, tenant checks, quantity/area reconciliation, append-only corrections, UI/fixtures and full scenario run |

Keep canonical AT and requirement IDs. The owner disposition is mirrored in the active carry-forward register; the acceptance inventory and PRS/SDD remain unchanged until each owning WP's scope and traceability review is complete.

## Owner decision

**Owner:** Product Owner (user in this session; personal name not supplied)
**Recorded:** 2026-12-29

1. **WP-V5-01 controlled re-entry first:** AT-084 and AT-085 are authorized for scoped re-entry. AT-085 is foundational because later governance and operations need authority resolved by role, evidence, and evaluation time. Include AT-084 in the same bounded identity re-entry to settle account/profile binding, revocation, and duplicate-provisioning behavior before later onboarding consumers.
2. **WP-V5-04 controlled re-entry second:** AT-086 and AT-087 are authorized, with explicit task-by-task disposition and architecture/QA review of CF-EG-01 through CF-EG-06. Evidence acquisition, exact-version lineage, and action/purpose-scoped authority are foundational to WP-V5-05 audio/governance and WP-V5-06 operations. Preserve CF-EG-09 and the accepted AT-016 exception. Do not move provider-tenant exchange implementation from WP-V5-07.
3. **Hold WP-V5-05** until each predecessor re-entry has passed its scoped gate, exact-candidate regression, independent review, and owner exit decision. Then reconcile and pass WP-V5-05's own start gate before product implementation. WP-V5-05 has not started and its gate is not ready.
4. AT-077, AT-089, and AT-090 stay routed to WP-V5-06 after WP-V5-05 exit. AT-089 and AT-090 are not approved as pilot commitments; the WP-V5-06 owner must record a scope disposition before finalizing that WP's scope.
5. AT-088 stays routed to WP-V5-07, with WP-V5-08 support in serial order. CF-EG-07 and CF-EG-08 remain due for their owning WP reviews.
6. All existing carry-forwards remain accounted for in the active register. No historical exit, accepted scenario, canonical ID, or decision history is replaced.

This is owner authorization for controlled re-entry, not an acceptance of implementation or evidence. Assign named architecture/QA reviewers in each WP re-entry scope record. The implementation author cannot substitute for independent review. Commits remain local; no push is authorized.

## WP-V5-05 start-gate status

WP-V5-05 is next in the active sequence. Its card is a draft, `tools/ci/gate-manifests/v5-wp-05.json` is absent, and no WP-V5-05 expected-red/start-gate evidence is present. After both predecessor re-entry exits, reconcile its acceptance set and create/validate the manifest, then run its expected-red, preflight, and hosted start gate. No WP-V5-05 product implementation should start before that gate passes.

## Decision record reference

This file records the session-supplied Product Owner disposition and is mirrored in the active carry-forward register. The existing canonical decision tracker is unchanged because no existing source decision status is changed here. Any later correction or status change to an existing canonical decision must use its append-only event process.
