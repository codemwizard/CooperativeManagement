# WP-V5-02 — Sites, land authority and project geography

**Specification baseline:** BRD/PRS/SDD v1.6  
**Status:** NOT_STARTED  
**Serial sequence:** 02 of 09  
**Primary QA cards:** C01; C02; C05  
**Dependencies:** WP-V5-00; WP-V5-01

## Scope

Tenant-local sites/areas; many-to-many project/site/area links; land-use authority; spatial overlap review; project lifecycle.

## Requirement coverage

FR-GEO-001, FR-GEO-002, FR-GEO-003, FR-PRJ-001, FR-PRJ-002, FR-PRJ-003, FR-PRJ-004, FR-PRJ-005, FR-PRJ-006, FR-PRJ-007, FR-PRJ-008, FR-PRJ-009, FR-PRJ-010, FR-PRJ-011, FR-PRJ-012

## Acceptance coverage

AT-006–007; AT-011; AT-030–031; AT-059–061; AT-078–079

## Entry criteria

- Every listed dependency has an accepted exit record.
- The upstream requirement and design baseline is controlled; relevant unresolved decisions are not silently assumed closed.
- Synthetic fixture and test environment are versioned.

## Exit criteria

Entry: WP01 accepted. Exit: multi-site and multi-project same-site tests pass; 5 ha rule remains configurable and unenforced until eligibility basis approved.

## Required evidence

Commit/build ID; migration IDs and replay result; API/database/browser integration test run; relevant AT/NAT results; negative tenant/security tests; environment/configuration; fixture version; logs/reports; reviewer; accepted exceptions; traceability update.

## Implementation restrictions

No parallel WP implementation. No live data or external provider activation before applicable legal/privacy/contract approvals. No scope expansion by implementation convenience.
