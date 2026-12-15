# WP-V5-06 — Operations, finance and commercial workflows

**Specification baseline:** BRD/PRS/SDD v1.6  
**Status:** NOT_STARTED  
**Serial sequence:** 06 of 09  
**Primary QA cards:** O01; F01  
**Dependencies:** WP-V5-02; WP-V5-03; WP-V5-04

## Scope

Procurement, inventory, assets, production, lots, buyer/supplier, cashbook, business plans and guarantee workflow with simulated/configurable inputs.

## Requirement coverage

FR-CMP-001, FR-CMP-002, FR-CMP-003, FR-CMP-004, FR-CMP-005, FR-CMP-006, FR-CMP-007, FR-EXT-001, FR-EXT-002, FR-EXT-003, FR-EXT-004, FR-EXT-005, FR-EXT-006, FR-EXT-007, FR-EXT-008, FR-EXT-009, FR-EXT-010, FR-FIN-001, FR-FIN-002, FR-FIN-003, FR-FIN-004, FR-FIN-005, FR-FIN-006, FR-FIN-007, FR-FIN-008, FR-FIN-009, FR-OPS-001, FR-OPS-002, FR-OPS-003, FR-OPS-004, FR-OPS-005, FR-OPS-006, FR-OPS-007, FR-OPS-008, FR-OPS-009

## Acceptance coverage

AT-013; AT-022; AT-033; AT-047; AT-051–053; AT-072–074; AT-076–077

## Entry criteria

- Every listed dependency has an accepted exit record.
- The upstream requirement and design baseline is controlled; relevant unresolved decisions are not silently assumed closed.
- Synthetic fixture and test environment are versioned.

## Exit criteria

Entry: WP03 and WP04 accepted. Exit: operational/financial records reconcile to project context; no money movement or live guarantee authority implied.

## Required evidence

Commit/build ID; migration IDs and replay result; API/database/browser integration test run; relevant AT/NAT results; negative tenant/security tests; environment/configuration; fixture version; logs/reports; reviewer; accepted exceptions; traceability update.

## Implementation restrictions

No parallel WP implementation. No live data or external provider activation before applicable legal/privacy/contract approvals. No scope expansion by implementation convenience.

**Allocation caveat:** FR-CMP-001–007 are provisionally proposed for this WP because SDD §22 omits their owner. This is not approved; resolve the SDD ownership gap before implementation.
