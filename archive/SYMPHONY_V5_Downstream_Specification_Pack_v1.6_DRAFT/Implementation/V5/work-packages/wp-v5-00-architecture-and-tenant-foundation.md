# WP-V5-00 — Architecture and tenant foundation

**Specification baseline:** BRD/PRS/SDD v1.6  
**Status:** NOT_STARTED  
**Serial sequence:** 00 of 09  
**Primary QA cards:** A01  
**Dependencies:** None

## Scope

Tenant/domain invariants; command/event conventions; audit and trace validator; build baseline.

## Requirement coverage

DOM-001, DOM-002, DOM-003, DOM-004, DOM-005, DOM-006, DOM-007, DOM-008, DOM-009

## Acceptance coverage

AT-070–071; AT-083; NAT-004; NAT-016

## Entry criteria

- Every listed dependency has an accepted exit record.
- The upstream requirement and design baseline is controlled; relevant unresolved decisions are not silently assumed closed.
- Synthetic fixture and test environment are versioned.

## Exit criteria

Entry: core v1.6 approved or explicitly authorised for implementation. Exit: architecture baseline, tenant-boundary tests, schema conventions and trace gate accepted.

## Required evidence

Commit/build ID; migration IDs and replay result; API/database/browser integration test run; relevant AT/NAT results; negative tenant/security tests; environment/configuration; fixture version; logs/reports; reviewer; accepted exceptions; traceability update.

## Implementation restrictions

No parallel WP implementation. No live data or external provider activation before applicable legal/privacy/contract approvals. No scope expansion by implementation convenience.
