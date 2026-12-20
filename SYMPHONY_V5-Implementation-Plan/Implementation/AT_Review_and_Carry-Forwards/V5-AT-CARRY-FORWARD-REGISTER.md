# V5 Acceptance Test Carry-Forward Register

**Document ID:** SYMPHONY-V5-AT-CF-001  
**Version:** 1.0  
**Date:** 20 December 2026  
**Status:** Working implementation register; scenario ownership is reconciled to the current traceability baseline. Formal Product Owner, architecture, QA and specialist approvals remain subject to the governance model.  
**Purpose:** Keep acceptance work that is not owned by WP-V5-02 visible, assign it to its owning WP, and direct the next implementation agent to the complete source and test contracts.

## WP-V5-02 start-gate disposition

**Start gate:** resolved. Hosted `V5-WP-START` run `50526759902` passed on test-only candidate `25aa504fd4d6353db45e0c146bd1d62cc89b17be` after expected-red evidence was accepted. The reconciled mapping also passed the hosted start gate in runs `50577572455` and `50577575502` on implementation candidate `7d2cf1ea63ae0550f7d1c7c9b568c06a6f396dbe`. **WP-V5-02 development exit: ACCEPTED / CLOSED** on review candidate `b5450b84a4b97d6f9563ff3e85105bc0bf935e35`; see [the signed exit decision](../../../evidence/v5/wp-v5-02/candidate/exit-decision.md), [independent review](../../../evidence/v5/wp-v5-02/review/review-record.md), and [evidence manifest](../../../evidence/v5/wp-v5-02/manifest/exit-evidence-manifest.json). PB-01 and specialist decisions still constrain live activation, while the carry-forward scenarios below remain assigned to WP-V5-03/06/07.

## Start here for the next implementation agent

WP-V5-02 is closed for development exit. The next serial package is WP-V5-03; agents working there must preserve the ownership and composite boundaries below. Open legal/policy decisions are not WP-V5-02 implementation work and do not revoke the accepted development exit.

1. Read this register and the [WP-V5-02 scenario resolution](WP-V5-02-AT-Scenario-Resolution.md).
2. Read the [Phase and WP Governance and Execution Model](../PHASE_AND_WP_GOVERNANCE_AND_EXECUTION_MODEL.md), [Implementation Sequence](../V5/IMPLEMENTATION_SEQUENCE.md), and [WP-V5-02 card](../V5/work-packages/wp-v5-02-sites-land-authority-and-project-geography.md).
3. For each carry-forward, read its canonical PRS AT row, the referenced feature file and the owning WP card before changing code or test ownership. Preserve the original AT identifier and QA card; those are separate from WP ownership.
4. Do not mark a parent composite scenario accepted until every listed WP slice has passed and its integrated assertion has been run.
5. Treat this register as a routing index, not as approval of policy/legal decisions or proof that any behavior is implemented.

## Scenario carry-forwards

| AT | Owning WP / QA card | Carry-forward work and acceptance boundary | Required destination and source references | Closure condition |
|---|---|---|---|---|
| AT-010 | WP-V5-03 / C06 | Implement shared activity/resource allocation: one source event, multiple project allocation lines, explicit basis and reconciliation; reject or idempotently handle duplicate source events; version adjustments and retain history. WP-V5-02 supplies valid project/site/area context only. | [WP-V5-03 card](../V5/work-packages/wp-v5-03-assignment-contribution-scope-and-activity-attribution.md); PRS AT-010; `qa/features/c06_acceptance.feature`; requirements FR-PRJ-006, FR-PRJ-007, FR-ACT-003, DOM-001, DOM-008. | WP-V5-03 behavior tests pass at application/database boundaries, including duplicate, reconciliation and adjustment-history cases; no WP-V5-02 route or fake repository is counted as evidence. |
| AT-013 | WP-V5-06 / F01 | Prove separate projects retain separate funding arrangements, budgets, facilities/obligations and actuals despite shared sites; funding source must not change project owner. WP-V5-02 supplies distinct project identities and geography only. | [WP-V5-06 card](../V5/work-packages/wp-v5-06-operations-finance-and-commercial-workflows.md); PRS AT-013; `qa/features/f01_acceptance.feature`; requirements FR-PRJ-005, FR-FIN-003, FR-EXT-007. | WP-V5-06 finance/operations integration assertions pass and are included in the parent cross-WP AT-061 run where applicable. |
| AT-063 | WP-V5-07 / X01 | Execute an allow-listed source-tenant projection under a restricted source identity and return only derived fields; ensure the recipient has no source-tenant principal, raw-table access or arbitrary SQL. Correct the prior mapped assertion that expected `liveDisclosureEnabled:false`; it contradicts the AT contract. | [WP-V5-07 card](../V5/work-packages/wp-v5-07-controlled-exchange-and-institutional-provider-workflows.md); PRS AT-063; `qa/features/x01_acceptance.feature`; requirements FR-PRJ-011, FR-TEN-001, FR-XCH-001. | Live source-generated projection and tenant-isolation tests pass at the real exchange boundary. A fixed response or route dry-run is insufficient. |
| AT-066 | WP-V5-07 / X01 | Implement task-scoped provider remediation: provider assignment and authorised projection, provider submission, cooperative review/application, and revocation/expiry behavior. Provider cannot edit source records directly. | [WP-V5-07 card](../V5/work-packages/wp-v5-07-controlled-exchange-and-institutional-provider-workflows.md); PRS AT-066; `qa/features/x01_acceptance.feature`; requirements FR-PRJ-012, FR-TA-001–004, SEC-ACC-004, DOM-007. | Provider/source tenant access negatives, submission and cooperative accept/reject paths, and revocation/expiry assertions pass with persisted audit/history. |

## Cross-WP parent scenarios

| Parent AT | WP-V5-02 slice | Later WP slices | Parent acceptance rule |
|---|---|---|---|
| AT-061 | WP-V5-02: site/area reuse by distinct projects, separate project-site associations and authority/history. | WP-V5-03: shared allocation and activity attribution (FR-PRJ-007 / FR-ACT-003). WP-V5-06: distinct funding, budgets and actuals (FR-PRJ-005 / FR-FIN-003). | Parent stays pending until all slices pass together: two projects may share geography without merging owner, authority, funding, budgets, assets, activities or outcomes. See PRS AT-061 and C02 feature. |
| AT-079 | WP-V5-02: lifecycle state and activation preconditions/history (FR-PRJ-008). | WP-V5-03: project-specific access policy, assignments and contribution scopes (FR-PRJ-009 / FR-PRJ-010). | Parent stays pending until the full transition/access policy passes together, including invalid transitions and closure preserving assignments, evidence and activity history. See PRS AT-079 and C02 feature. |

WP-V5-02 may report only its owned slice at its exit. Integrated parent acceptance remains an explicit dependency for later WP integration and Phase 2 acceptance; it must not be counted as a whole-scenario WP-V5-02 pass.

## WP-V5-02 specification and decision carry-forwards

These matters remain visible while WP-V5-02 proceeds with reversible, synthetic/configurable implementation. They are not resolved by the implementation author:

| ID | Decision or specification gap | Interim implementation constraint | Owner/decision competence and closure evidence |
|---|---|---|---|
| WP02-DEC-01 | Legal/policy authority acceptance criteria and validation states. | Store evidence, scope and dates separately; synthetic fixtures only; do not treat self-attestation as legal sufficiency or enable live activation on it. | Product Owner and qualified land/legal-policy authority; approved decision and tests of status transitions/activation guard. |
| WP02-DEC-03 | Site water-source data contract. | Do not omit the FR-PRJ-001 requirement or silently invent a permanent schema. | Product/architecture and water/resource specialist; source specification and AT-078 fixture/assertions updated. |
| WP02-DEC-04 | Meaning/ownership of site responsible parties versus project responsible parties. | Keep site and project accountability distinct. | Product Owner/operations and architecture; approved model and AT-078 contract update. |
| WP02-DEC-05 | Full lifecycle transition edges and terminal-state rules. | Implement approved activation guards and a versioned policy mechanism; do not claim a complete matrix until approved. | Product Owner/governance; approved transition table and positive/negative AT-079 lifecycle-slice tests. |
| WP02-DEC-06 | Geometry measurement method, tolerance, rounding and versioning. | Use server-calculated geometry; do not accept client-supplied area as authoritative. | Architecture/geospatial specialist and Product Owner; versioned method, tolerance contract and repeatable spatial tests. |

## Governing references

- [Source AT review and scenario implementation map](WP-V5-02-AT-Scenario-Resolution.md) and [machine-readable ownership map](WP-V5-02-Scenario-Implementation-Map.json).
- [Phase/WP governance](../PHASE_AND_WP_GOVERNANCE_AND_EXECUTION_MODEL.md) and [V5 execution sequence](../V5/IMPLEMENTATION_SEQUENCE.md).
- [Master traceability matrix](../../04_MASTER_TRACEABILITY_MATRIX_v2.0_REVISED_DRAFT.csv) and [PRS v2.0 revised draft](../../02_SYMPHONY_PRS_v2.0_REVISED_DRAFT.md).
- [WP-V5-03](../V5/work-packages/wp-v5-03-assignment-contribution-scope-and-activity-attribution.md), [WP-V5-06](../V5/work-packages/wp-v5-06-operations-finance-and-commercial-workflows.md), and [WP-V5-07](../V5/work-packages/wp-v5-07-controlled-exchange-and-institutional-provider-workflows.md).
- [V5 acceptance inventory](../V5/qa/v5-acceptance-inventory.json), [step-definition map](../V5/qa/v5-step-definition-map.json), and each owning QA-card feature file.

## Change control

When an owning WP starts, its agent must update that WP card, scope reconciliation, acceptance inventory/step map, test fixtures and evidence references as one traceable change. Preserve the canonical QA-card and scenario IDs. If a requirement owner changes, update the master traceability matrix first, then regenerate/verify the derived inventory and gate mappings. Record superseded mappings rather than deleting audit history. No item is closed by a planning document alone.
