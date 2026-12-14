# 07 — V5 Work-Package and Acceptance Coverage Plan

**Document ID:** SYMPHONY-WP-001  
**Version:** 1.3 — Draft  
**Status:** Proposed V5 execution structure; requires product, architecture, engineering and QA approval.

## 1. Purpose and authority

This plan closes the structural gap between the V5 requirement catalogue and the existing V4 implementation plan. It proposes V5-specific work-package identifiers and acceptance ownership for every capability family. It does not repurpose V4 `IMP-Px-WPy.z`, `REM-WPy.z` or legacy `REQ-*` identifiers as V5 requirement IDs. The plan is subordinate to BRD/PRS/SDD v1.3. The row-level requirement links are in `04_MASTER_TRACEABILITY_MATRIX_v1.3_DRAFT.csv`.

## 2. Proposed V5 work-package catalogue

| Proposed WP ID | Capability / scope | Primary PRS requirements | Candidate acceptance scenarios | Dependencies | Exit gate / evidence |
|---|---|---|---|---|---|
| WP-V5-00 | Baseline reconciliation, domain contracts, requirement governance, repository/migration inventory, CI trace gate and integrated plan | All PRS IDs; NFR-MAINT-001 | All AT-001–AT-022; trace validator | None; first | Approved source baseline; canonical ID registry; all requirements assigned to WP and acceptance owner; migration baseline verified; no unreviewed dangling IDs. |
| WP-V5-01 | Person identity, membership, enterprise profiles, legal-form branching, document capture, applicant onboarding and verified affiliation | FR-ID-001–019; FR-ONB-001–006; DOM-005 | AT-001, AT-002, AT-008, AT-017, AT-021, AT-023, AT-024, AT-027 | WP-V5-00 | Cooperative member enrolment creates person/membership/provisional profile only; no project; informal and registered sole-proprietor branches pass; company/cooperative branches pass; no duplicate identity/enterprise. |
| WP-V5-02 | Sites, tenure evidence, projects, activity areas, project assignments, independent project ownership, shared-site separation and observational projections | FR-PRJ-001–012; DOM-001–009 | AT-003–AT-008; AT-001; AT-025; AT-026; AT-028; AT-029; AT-030 | WP-V5-01 | Site/project cardinality, explicit assignment, independent owner control, read-only allow-listed projections, no cooperative enforcement, project-scoped activity and negative permission tests pass. |
| WP-V5-03 | Cooperative governance, meetings, audio intake, Nyanja/Chewa transcription, English working translation, decision extraction, approvals and policy activation | FR-GOV-001–010; NFR-I18N-001 | AT-009, AT-010, AT-011 | WP-V5-00; WP-V5-01 | Original audio and transcript provenance retained; human approval required; no candidate extraction changes policy; versioned approved policy and rollback evidence. Provider and legal gates separately approved before live audio. |
| WP-V5-04 | Project operations: production, crop cycles, procurement, inventory, assets, irrigation, maintenance, harvest and operational evidence | FR-OPS-001–009 | AT-004, AT-012, AT-018, AT-020 | WP-V5-02 | Every activity/stock/asset movement is project-scoped or allocated; ledger reconciliation and correction history pass; operational evidence is traceable. |
| WP-V5-05 | Commercial workflows, buyers/off-takers, supplier/equipment records, finance/cashbook, reconciliation, business planning and readiness evidence | FR-FIN-001–009; FR-CMP-001–007 | AT-013, AT-014, AT-015, AT-016, AT-019 | WP-V5-02; WP-V5-04 | Buyer/supplier/financier roles remain distinct; partial acceptance and settlement reconcile; plans version assumptions; no creditworthiness/approval prediction. |
| WP-V5-06 | Technical assistance, partner access, institutional workflows, independent enterprise relationships, lender workflows and configurable guarantee lifecycle | FR-TA-001–005; FR-EXT-001–010; WF-02; WF-07; WF-09; WF-10 | AT-006, AT-007, AT-008, AT-014, AT-016, AT-017, AT-021, AT-022 | WP-V5-01; WP-V5-02; WP-V5-05 | TA is task-scoped; partner data purpose/agreement scoped; institutional workflow does not imply underwriting; guarantee lifecycle works with simulated/configurable inputs; live guarantee blocked pending legal/authority approval. |
| WP-V5-07 | Security, privacy, tenant/project isolation, access audit, data subject controls, retention, masking, telemetry and provenance | SEC-ACC-001–008; NFR-SEC-001/002; NFR-PRV-001; NFR-AUD-001; NFR-OBS-001 | AT-005, AT-006, AT-007, AT-019, AT-020 plus security/privacy test suite | WP-V5-00; WP-V5-01; WP-V5-02 | Permission matrix, masking, audit integrity, data lifecycle, log scrubbing and cross-tenant negative tests pass; legal/privacy approval before real personal data. |
| WP-V5-08 | Offline capture/sync, conflict resolution, reliability, availability, performance, scale, backup/recovery, export, accessibility and operational readiness | NFR-OFF-001/002; NFR-REL-001; NFR-AV-001; NFR-PERF-001; NFR-REC-001; NFR-SCALE-001; NFR-UX-001; NFR-PORT-001 | AT-018, AT-019, plus NFR-specific load, restore, accessibility, export and fault-injection suites | WP-V5-01–WP-V5-07 | Approved NFR schedule; representative workload tests; restore drill; offline conflict suite; export reconciliation; accessibility and operations sign-off. |

## 3. Acceptance scenario allocation

The original PRS acceptance catalogue AT-001–AT-022 is retained without renumbering, and AT-023–AT-030 are added to cover v1.2 member-attestation, verifier, project-scope and site-or-plot decisions. Candidate allocation is: AT-001/002/008/017/021/023/024/027 to identity/onboarding and affiliation; AT-003/004/005/006/007/008/025/026/028/029/030 to site/project/access; AT-009/010/011 to governance/audio/policy; AT-004/012/018/020 to operations and evidence; AT-013/014/015/016/019 to commercial/finance/readiness/privacy; AT-022 to guarantee. NFRs require dedicated measurable verification suites in addition to functional AT scenarios.

An AT may support multiple requirements and work packages. The matrix therefore records candidate many-to-many links. QA must decompose high-level ATs into executable Gherkin/API/database/UI test cases and assign stable BDD/test IDs. A candidate AT link is not proof that the repository currently implements or passes it.

## 4. Relationship to current repository plans

- `Implementation-Plan-V4/06-phased-plan.md`, `task-id-registry.json` and `traceability-matrix.md` remain historical V4 execution authorities. They use V4 REQ/BDD/INV/WP namespaces and do not constitute the V5 WP catalogue.
- Phase 2 work-package cards are drafts; their task/scenario ownership is not accepted as V5 mapping without review.
- V4 features and tests may be reused where semantics match, but must be explicitly cross-mapped to V5 PRS IDs and reviewed for changed domain behaviour.
- The V5 integrated implementation plan must decompose WP-V5-00–08 into task IDs, dependencies, owners, estimates, prerequisites, CI gates, test references and evidence locations.

## 5. Sequencing and release treatment

The proposed dependency order is WP-V5-00 → WP-V5-01 → WP-V5-02 → WP-V5-04/WP-V5-03 → WP-V5-05 → WP-V5-06, with WP-V5-07 and WP-V5-08 cross-cutting and gated before real data/pilot release as applicable. This is a dependency proposal, not a claim that all preceding packages must be fully complete before parallel design work; implementation sequencing must be resolved in the integrated plan.

P2 capabilities remain in scope for full V5 development. Their exclusion from pilot journeys/KPIs does not permit omission from work-package coverage. Guarantee workflow development may proceed with simulated/configurable inputs; live guarantee transactions remain separately gated.

## 6. Definition of done for each work package

1. All allocated PRS IDs have explicit BRD and SDD links or a recorded exception.
2. Every requirement has one or more executable acceptance tests or a documented rationale for non-automation.
3. Tests include positive, negative, boundary, tenancy/privacy and failure cases as relevant.
4. Migration/schema changes are additive, ordered and clean-database tested.
5. Evidence is stored under a stable path with build, commit/archive identity, environment, command, result and reviewer.
6. Work-package status distinguishes planned, in progress, implemented, tested, accepted and blocked.


## v1.4 revision status
This document is retained from v1.3 as the starting control artifact. The v1.4 owner-clarification overlay and five controlled supporting specifications are included in this pack. Detailed row-level reconciliation and acceptance validation remain review activities; do not treat copied matrices as automatically reconciled.
