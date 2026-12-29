# V5 reconciliation — owner disposition request

**Status:** Proposal for an explicit recorded owner/governance decision. Nothing below is approved by this document.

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

Use a local carry-forward identifier only after the existing register convention and owner approve it. Keep all proposed items in this document until an owner disposition is recorded; do not edit the canonical register or inventory as if these proposals were accepted.

## Decisions requested

**Implementation-order recommendation:** prioritize the WP-V5-01/WP-V5-04 prerequisite review before WP-V5-05 implementation. AT-085 affects effective authority consumed by governance/operations; AT-086/087 affect evidence acquisition and exact-version/action authority consumed by WP-V5-05/06/07. AT-084 is also predecessor follow-on work, but its direct dependency on WP-V5-05 is less established and should be assessed separately. This recommendation does not itself record the owner decision to hold WP-V5-05.

Please record one disposition for each predecessor pair and the WP-V5-05 gate impact:

| Decision | Option A | Option B | Option C |
|---|---|---|---|
| AT-084/085 (WP-V5-01) | Hold WP-V5-05; authorize controlled WP-V5-01 re-entry first | Do not hold WP-V5-05; schedule a separately governed sequential follow-on after WP-V5-05 and before any dependent WP-V5-06 start | Defer/reject with rationale; WP-V5-05 may proceed after its own gate |
| AT-086/087 (WP-V5-04) | Hold WP-V5-05; authorize controlled WP-V5-04 re-entry first | Do not hold WP-V5-05; schedule a separately governed sequential follow-on after WP-V5-05 and before any dependent WP-V5-06 start | Defer/reject with rationale; WP-V5-05 may proceed after its own gate |
| AT-089 two-stakeholder comparison | Approve as pilot scope under WP-V5-06 | Keep as planned post-pilot elaboration | Reject/defer with rationale |
| AT-090 buyer instruction comparison | Approve as pilot scope under WP-V5-06 | Keep as planned post-pilot elaboration | Reject/defer with rationale |

For any re-entry/follow-on, record the owner, reviewer role, exact delivery gate, regression obligations, scenario ownership, due sequence position, and whether it blocks WP-V5-05 or WP-V5-06. For any deferral/rejection, record rationale and the interim restriction.

## WP-V5-05 start-gate status

WP-V5-05 is the next serial package in the active status and sequence documents. Its card is a draft, `tools/ci/gate-manifests/v5-wp-05.json` is absent, and no WP-V5-05 expected-red/start-gate evidence is present in the checked repository. Once the predecessor disposition above is recorded, reconcile the WP-V5-05 acceptance set and create/validate the manifest, then run its expected-red start gate and required preflight/hosted gate. No WP-V5-05 product implementation should start before that gate passes.

## Recorded decision

- Owner/governance authority:
- Date:
- AT-084/085 disposition and rationale:
- AT-086/087 disposition and rationale:
- WP-V5-05 hold/sequence disposition:
- AT-089 pilot disposition:
- AT-090 pilot disposition:
- Reviewer:
- Decision record/register reference:
