# WP-V5-07 — Controlled exchange and institutional/provider workflows

**Specification baseline:** BRD/PRS/SDD v1.6  
**Status:** NOT_STARTED  
**Serial sequence:** 07 of 09  
**Primary QA cards:** X01  
**Dependencies:** WP-V5-00; WP-V5-01; WP-V5-04; WP-V5-06

## Scope

Source-side projections; snapshot packages; recipient imports; indicator aggregation; TA/VVB/lender/buyer/sponsor requests and returned submissions.

## Requirement coverage

FR-TA-001, FR-TA-002, FR-TA-003, FR-TA-004, FR-TA-005, FR-TEN-001, FR-XCH-001, FR-XCH-002, FR-XCH-003, FR-XCH-004

## Acceptance coverage

AT-028–029; AT-041–043; AT-054–055; AT-063–066; AT-074–075; NAT-015

## Entry criteria

- Every listed dependency has an accepted exit record.
- The upstream requirement and design baseline is controlled; relevant unresolved decisions are not silently assumed closed.
- Synthetic fixture and test environment are versioned.

## Exit criteria

Entry: WP04 and WP06 accepted. Exit: C4 negative tests, projection/package lifecycle, recipient-copy and remediation-return tests pass.

## Required evidence

Commit/build ID; migration IDs and replay result; API/database/browser integration test run; relevant AT/NAT results; negative tenant/security tests; environment/configuration; fixture version; logs/reports; reviewer; accepted exceptions; traceability update.

## Implementation restrictions

No parallel WP implementation. No live data or external provider activation before applicable legal/privacy/contract approvals. No scope expansion by implementation convenience.
