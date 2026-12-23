# V5 Acceptance Test Carry-Forward Register

**Document ID:** SYMPHONY-V5-AT-CF-001  
**Version:** 1.0  
**Date:** 20 December 2026  
**Status:** Working implementation register; scenario ownership is reconciled to the current traceability baseline. Formal Product Owner, architecture, QA and specialist approvals remain subject to the governance model.  
**Purpose:** Keep acceptance work that is not owned by WP-V5-02 visible, assign it to its owning WP, and direct the next implementation agent to the complete source and test contracts.

## WP-V5-02 start-gate disposition

**Start gate:** resolved. Hosted `V5-WP-START` run `50526759902` passed on test-only candidate `25aa504fd4d6353db45e0c146bd1d62cc89b17be` after expected-red evidence was accepted. The reconciled mapping also passed the hosted start gate in runs `50577572455` and `50577575502` on implementation candidate `7d2cf1ea63ae0550f7d1c7c9b568c06a6f396dbe`. **WP-V5-02 development exit: ACCEPTED / CLOSED** on review candidate `b5450b84a4b97d6f9563ff3e85105bc0bf935e35`; see [the signed exit decision](../../../evidence/v5/wp-v5-02/candidate/exit-decision.md), [independent review](../../../evidence/v5/wp-v5-02/review/review-record.md), and [evidence manifest](../../../evidence/v5/wp-v5-02/manifest/exit-evidence-manifest.json). PB-01 and specialist decisions still constrain live activation, while the carry-forward scenarios below remain assigned to WP-V5-03/06/07.

## Start here for the next implementation agent

WP-V5-00 through WP-V5-03 are closed for development exit. The next serial package is WP-V5-04; agents working there must preserve the ownership and composite boundaries below. Open legal/policy decisions are not WP-V5-02 implementation work and do not revoke its accepted development exit.

1. Read this register and the [WP-V5-02 scenario resolution](WP-V5-02-AT-Scenario-Resolution.md).
2. Read the [Phase and WP Governance and Execution Model](../PHASE_AND_WP_GOVERNANCE_AND_EXECUTION_MODEL.md), [Implementation Sequence](../V5/IMPLEMENTATION_SEQUENCE.md), and the owning WP card.
3. WP-V5-04 agents must read the [Evidence Governance and Institutional Confidence Carry-Forward Assessment](SYMPHONY_V5_Evidence_Governance_Institutional_Confidence_Carry_Forward_Assessment.md) in full and record an explicit task-by-task disposition for CF-EG-01 through CF-EG-06 and the WP-V5-04 portion of CF-EG-09 before finalizing WP-V5-04 scope or changing product behavior. The assessment remains proposed until owner, architecture and QA review; do not silently omit it or treat it as approved product policy.
4. For each accepted carry-forward, read its canonical PRS requirement/AT source, referenced feature file and owning WP card before changing code or test ownership. Preserve original canonical requirement, AT and QA-card identifiers; those are separate from WP ownership.
5. Do not mark a parent composite scenario accepted until every listed WP slice has passed and its integrated assertion has been run.
6. Treat this register as a routing index, not as approval of policy/legal decisions or proof that any behavior is implemented.

## Evidence governance and institutional confidence carry-forward

**Source:** [SYMPHONY V5 Evidence Governance and Institutional Confidence Carry-Forward Assessment](SYMPHONY_V5_Evidence_Governance_Institutional_Confidence_Carry_Forward_Assessment.md), document `SYMPHONY-V5-CF-EG-001`, version 1.0.

**Disposition:** Owner-directed WP elaboration is in progress. This instruction adopts the assessment as an implementation input against existing requirement families; architecture and QA review remain open for detailed contracts, scenario sufficiency and any schema/API decisions. It does not approve new policy, thresholds or product claims. Each task must receive an explicit accepted, deferred or rejected disposition with rationale and reviewer before its owning WP scope is finalized. Accepted tasks must map to exact existing requirements and AT/NAT contracts; no canonical identifiers are created here.

| Local task | Primary WP | Supporting WP(s) | Current disposition | Required routing |
|---|---|---|---|
| CF-EG-01 — Claim-level evidence confidence and assurance profile | WP-V5-04 | WP-V5-07, WP-V5-08 | Adopted for WP elaboration; architecture/QA review open. | Map to AT-016/024 and export AT-020/040 only where assertions distinguish claim-level assessment from item-level classification; add governed coverage if insufficient. |
| CF-EG-02 — Explicit claim-to-evidence relationships | WP-V5-04 | WP-V5-06, WP-V5-07 | Adopted for WP elaboration; architecture/QA review open. | Map to AT-017/018/036/040; WP-V5-04 governs evidence relationships; WP-V5-06 retains source-of-record ownership. |
| CF-EG-03 — Source independence and dependency assessment | WP-V5-04 | WP-V5-07 | Adopted for WP elaboration; architecture/QA review open. | Map to AT-016/024/036; preserve common-origin/dependency limitations and do not infer independence. |
| CF-EG-04 — Evidence sufficiency, materiality and intended-use criteria | WP-V5-04 | WP-V5-06, WP-V5-07 | Adopted for WP elaboration; architecture/QA review open. | Map to AT-016/024/039 where behavior is asserted; criteria remain scoped/versioned without invented universal thresholds. |
| CF-EG-05 — Verifier competence, authority and engagement governance | WP-V5-04 | WP-V5-05, WP-V5-07 | Adopted for WP elaboration; architecture/QA review open. | Map to AT-016/024/038; WP-V5-04 owns verifier/engagement assurance, with governance evidence from WP-V5-05 as applicable. |
| CF-EG-06 — Contradiction, discrepancy and residual-uncertainty handling | WP-V5-04 | WP-V5-06, WP-V5-07 | Adopted for WP elaboration; architecture/QA review open. | Map to AT-018/036/037/039; preserve evidence-level contradiction and uncertainty, leaving domain reconciliation to WP-V5-06. |
| CF-EG-07 — Institutional Evidence Assurance Profile and package disclosure | WP-V5-07 | WP-V5-04, WP-V5-08 | Proposed — owner, architecture and QA disposition pending. | WP-V5-07 owns immutable recipient-facing package/snapshot and disclosure; WP-V5-04 supplies authoritative assurance data. |
| CF-EG-08 — Platform assurance and operational trust evidence | WP-V5-08 | WP-V5-00, WP-V5-04, WP-V5-07 | Proposed — owner, architecture and QA disposition pending. | WP-V5-08 owns cross-cutting platform-control proof; preserve shared tenant, evidence-domain and exchange ownership boundaries. |
| CF-EG-09 — Configurable assurance-rule applicability and VVB provider-tenant assignment | WP-V5-04 (AT-016/024 acceptance; versioned profiles, engagement history, rule evaluation); WP-V5-07 (assigned AT-016 provider-tenant exchange implementation; institution assignment, projection/task/submission) | WP-V5-00; WP-V5-08 | Owner-directed implementation elaboration in progress; architecture/QA review open. Product Owner separately authorizes AT-016 as a WP-V5-04 development-closeout review exception, deferred to WP-V5-07; independent reviewer disposition is pending. | WP-V5-04 retains AT-016 primary acceptance ownership under the PRS trace. WP-V5-07 is explicitly assigned the AT-016 independent VVB provider-tenant exchange implementation; AT-063/066 provide its projection and provider-workflow acceptance evidence. Keep verifier/provider identity and authentication in the VVB tenant; record engagement history by default; apply record_only/warn/block by versioned project policy; enforce applicable mandatory law; persist exact profile/rule evaluation across task return. The closeout exception permits review to proceed, but does not count AT-016 as passed or accept WP-V5-04 exit. Full requirements and evidence cases are in CF-EG-09 of the linked assessment. |

**Non-skip control:** Before the relevant WP scope reconciliation is finalized, its owner records the task disposition, reviewer, rationale, exact existing requirement IDs, affected AT/NAT scenarios, acceptance evidence and any unresolved decision. A `deferred` item retains an owner, due WP/gate and interim constraint; a `rejected` item retains the competent decision and rationale. Silence, omission from a scenario list, or an unchanged inventory is not a disposition. WP-V5-04 is now in progress under the owner direction; WP-V5-07 and WP-V5-08 must review CF-EG-07 and CF-EG-08 when those WPs are prepared. Architecture/QA review must still resolve scenario adequacy and detailed contract choices before they are treated as finalized.

## Scenario carry-forwards

| AT | Owning WP / QA card | Carry-forward work and acceptance boundary | Required destination and source references | Closure condition |
|---|---|---|---|---|
| AT-010 | WP-V5-03 / C06 | Implement shared activity/resource allocation: one source event, multiple project allocation lines, explicit basis and reconciliation; reject or idempotently handle duplicate source events; version adjustments and retain history. WP-V5-02 supplies valid project/site/area context only. | [WP-V5-03 card](../V5/work-packages/wp-v5-03-assignment-contribution-scope-and-activity-attribution.md); PRS AT-010; `qa/features/c06_acceptance.feature`; requirements FR-PRJ-006, FR-PRJ-007, FR-ACT-003, DOM-001, DOM-008. | WP-V5-03 behavior tests pass at application/database boundaries, including duplicate, reconciliation and adjustment-history cases; no WP-V5-02 route or fake repository is counted as evidence. |
| AT-013 | WP-V5-06 / F01 | Prove separate projects retain separate funding arrangements, budgets, facilities/obligations and actuals despite shared sites; funding source must not change project owner. WP-V5-02 supplies distinct project identities and geography only. | [WP-V5-06 card](../V5/work-packages/wp-v5-06-operations-finance-and-commercial-workflows.md); PRS AT-013; `qa/features/f01_acceptance.feature`; requirements FR-PRJ-005, FR-FIN-003, FR-EXT-007. | WP-V5-06 finance/operations integration assertions pass and are included in the parent cross-WP AT-061 run where applicable. |
| AT-063 | WP-V5-07 / X01 | Execute an allow-listed source-tenant projection under a restricted source identity and return only derived fields; ensure the recipient has no source-tenant principal, raw-table access or arbitrary SQL. Correct the prior mapped assertion that expected `liveDisclosureEnabled:false`; it contradicts the AT contract. | [WP-V5-07 card](../V5/work-packages/wp-v5-07-controlled-exchange-and-institutional-provider-workflows.md); PRS AT-063; `qa/features/x01_acceptance.feature`; requirements FR-PRJ-011, FR-TEN-001, FR-XCH-001. | Live source-generated projection and tenant-isolation tests pass at the real exchange boundary. A fixed response or route dry-run is insufficient. |
| AT-066 | WP-V5-07 / X01 | Implement task-scoped provider remediation and VVB verification: source-side assignment issues an authorised, limited projection to the provider's own tenant; provider assignment/task, submission, source-side review/application, and revocation/expiry are append-only and auditable. Provider cannot edit source records or authenticate as a source-tenant user. Evaluate the WP-V5-04 versioned assurance profile before assignment; record reuse by default and enforce restrictions only where configured or legally mandatory. Zambia SI No. 5 of 2026 regulation 26 applies when its carbon-credit activity/jurisdiction conditions are met and cannot be opted out of. | [WP-V5-07 card](../V5/work-packages/wp-v5-07-controlled-exchange-and-institutional-provider-workflows.md); PRS AT-066; `qa/features/x01_acceptance.feature`; requirements FR-PRJ-012, FR-TA-001–004, SEC-ACC-004, DOM-007; supporting WP-V5-04 AT-016/024 verifier authority and scope. | Provider/source tenant access negatives, projection minimization, submission and source review/accept/reject, revocation/expiry, exact activity/version/profile attribution, record-only reuse, configured warning/block behavior, and mandatory Zambia separation when applicable pass with persisted audit/history. |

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
