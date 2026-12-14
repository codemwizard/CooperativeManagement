# WP-V5-01 — Person, membership and legal-form identity

**Specification baseline:** BRD/PRS/SDD v1.6  
**Status:** NOT_STARTED  
**Serial sequence:** 01 of 09  
**Primary QA cards:** B01; B02; B03  
**Dependencies:** WP-V5-00

## Scope

Tenant-local natural persons, member operating profile, cooperative membership, business-name/company/other-organisation branches, authority relationships.

## Requirement coverage

FR-ID-001, FR-ID-002, FR-ID-003, FR-ID-004, FR-ID-005, FR-ID-006, FR-ID-007, FR-ID-008, FR-ID-009, FR-ID-010, FR-ID-011, FR-ID-012, FR-ID-013, FR-ID-014, FR-ID-015, FR-ID-016, FR-ID-017, FR-ID-018, FR-ID-019, FR-ONB-001, FR-ONB-002, FR-ONB-003, FR-ONB-004, FR-ONB-005, FR-ONB-006

## Acceptance coverage

AT-001–003; AT-014–015; AT-021; AT-023; AT-027; AT-044; AT-047; AT-050; AT-056–058; AT-081

## Entry criteria

- Every listed dependency has an accepted exit record.
- The upstream requirement and design baseline is controlled; relevant unresolved decisions are not silently assumed closed.
- Synthetic fixture and test environment are versioned.

## Exit criteria

Entry: WP00 accepted. Exit: identity/legal-form separation and membership/attestation workflows pass; no project/site auto-created at enrolment.

## Required evidence

Commit/build ID; migration IDs and replay result; API/database/browser integration test run; relevant AT/NAT results; negative tenant/security tests; environment/configuration; fixture version; logs/reports; reviewer; accepted exceptions; traceability update.

## Implementation restrictions

No parallel WP implementation. No live data or external provider activation before applicable legal/privacy/contract approvals. No scope expansion by implementation convenience.
