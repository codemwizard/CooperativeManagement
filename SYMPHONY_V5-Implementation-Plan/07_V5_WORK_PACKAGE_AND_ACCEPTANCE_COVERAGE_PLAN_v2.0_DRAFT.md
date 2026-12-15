# 07 — V5 Work Package and Acceptance Coverage Plan

**Document ID:** SYMPHONY-WP-001  
**Version:** 2.0 DRAFT  
**Date:** 14 December 2026  
**Status:** Controlled downstream draft; owner, architecture, legal/policy and QA approvals remain outstanding.  
**Authority:** BRD v2.0 → PRS v2.0 → SDD v2.0.  
**Source repository:** `Prototype.zip` supplied in this conversation; archive SHA-256 recorded in the implementation baseline.

## 1. Purpose and authority

This plan reproduces the serial ownership contract in SDD §16.1 and §22. Each PRS requirement has one primary owning work package. Supporting work packages are dependencies/integration participants only; they are not duplicate owners.

## 2. Canonical work-package allocation

| WP | Work package | Primary scope | QA cards | Dependencies | Requirement IDs from v2.0 matrix |
| --- | --- | --- | --- | --- | --- |
| WP-V5-00 | WP-V5-00 — Architecture and tenant foundation | Domain boundaries, tenant invariants, command/event contracts, schema conventions, audit and trace gate. | A01 | None | DOM-001; DOM-002; DOM-003; DOM-004; DOM-005; DOM-006; DOM-007; DOM-008; DOM-009; DOM-010 |
| WP-V5-01 | WP-V5-01 — Person, membership and legal-form identity | Person identity, member operating profile, membership, business-name/company/other organisation onboarding, authority relationships. | B01; B02; B03 | WP-V5-00 | FR-ID-001; FR-ID-002; FR-ID-003; FR-ID-004; FR-ID-005; FR-ID-006; FR-ID-007; FR-ID-008; FR-ID-009; FR-ID-010; FR-ID-011; FR-ID-012; FR-ID-013; FR-ID-014; FR-ID-015; FR-ID-016; FR-ID-017; FR-ID-018; FR-ID-019; FR-ONB-001; FR-ONB-002; FR-ONB-003; FR-ONB-004; FR-ONB-005; FR-ONB-006 |
| WP-V5-02 | WP-V5-02 — Sites, land authority and project geography | Site/area model, land-use authority, ProjectSite/ProjectSiteArea, project lifecycle and overlap review. | C01; C02; C05 | WP-V5-00; WP-V5-01 | FR-GEO-001; FR-GEO-002; FR-GEO-003; FR-PRJ-001; FR-PRJ-002; FR-PRJ-003; FR-PRJ-004; FR-PRJ-005; FR-PRJ-006; FR-PRJ-007; FR-PRJ-008; FR-PRJ-009; FR-PRJ-010; FR-PRJ-011; FR-PRJ-012 |
| WP-V5-03 | WP-V5-03 — Assignment, contribution scope and activity attribution | Project assignments, versioned scopes, activity locations/participants, member contributions and shared allocations. | C03; C06 | WP-V5-01; WP-V5-02 | FR-ACT-001; FR-ACT-002; FR-ACT-003; FR-SCP-001; FR-SCP-002; FR-SCP-003; FR-SCP-004; FR-SCP-005 |
| WP-V5-04 | WP-V5-04 — Evidence and assurance | Evidence identity/version, acquisition, provenance, custody, integrity, attestation, verification, correction, retention and export. | E01 | WP-V5-00; WP-V5-01 | FR-EVD-001; FR-EVD-002; FR-EVD-003; FR-EVD-004; FR-EVD-005; FR-EVD-006; FR-EVD-007; FR-EVD-008 |
| WP-V5-05 | WP-V5-05 — Governance and server-side audio | Legal-form governance adapters, meeting records, audio jobs, transcript/translation review, decisions and policy activation. | G01 | WP-V5-01; WP-V5-04 | FR-GOV-001; FR-GOV-002; FR-GOV-003; FR-GOV-004; FR-GOV-005; FR-GOV-006; FR-GOV-007; FR-GOV-008; FR-GOV-009; FR-GOV-010; FR-GVC-001; FR-GVC-002; FR-GVC-003 |
| WP-V5-06 | WP-V5-06 — Operations, finance and commercial workflows | Compliance catalogue/obligations/actions, procurement, inventory, assets, production, lots, buyer/supplier operational records (`FR-EXT-001–004`), cashbook and business plans. | O01; F01; P01 | WP-V5-01; WP-V5-02; WP-V5-03; WP-V5-04; WP-V5-05 | FR-CMP-001; FR-CMP-002; FR-CMP-003; FR-CMP-004; FR-CMP-005; FR-CMP-006; FR-CMP-007; FR-EXT-001; FR-EXT-002; FR-EXT-003; FR-EXT-004; FR-FIN-001; FR-FIN-002; FR-FIN-003; FR-FIN-004; FR-FIN-005; FR-FIN-006; FR-FIN-007; FR-FIN-008; FR-FIN-009; FR-OPS-001; FR-OPS-002; FR-OPS-003; FR-OPS-004; FR-OPS-005; FR-OPS-006; FR-OPS-007; FR-OPS-008; FR-OPS-009 |
| WP-V5-07 | WP-V5-07 — Controlled exchange and institutional/provider workflows | Source-side projections, snapshot packages, recipient imports, indicator aggregation, TA/VVB/lender requests, affiliation and guarantee-support records (`FR-EXT-005–010`) using simulated inputs, and returned submissions. | X01; F01 (for `AT-022` guarantee-support verification) | WP-V5-00; WP-V5-01; WP-V5-04; WP-V5-06 | FR-EXT-005; FR-EXT-006; FR-EXT-007; FR-EXT-008; FR-EXT-009; FR-EXT-010; FR-TA-001; FR-TA-002; FR-TA-003; FR-TA-004; FR-TA-005; FR-TEN-001; FR-XCH-001; FR-XCH-002; FR-XCH-003; FR-XCH-004 |
| WP-V5-08 | WP-V5-08 — Cross-cutting hardening and NFR acceptance | Security/privacy, offline sync, reliability, availability, performance, scale, recovery, UX, observability and final trace gates. | R01 | WP-V5-00 through WP-V5-07 | NFR-AUD-001; NFR-AV-001; NFR-I18N-001; NFR-MAINT-001; NFR-OBS-001; NFR-OFF-001; NFR-OFF-002; NFR-PERF-001; NFR-PORT-001; NFR-PRV-001; NFR-REC-001; NFR-REL-001; NFR-SCALE-001; NFR-SEC-001; NFR-SEC-002; NFR-UX-001; SEC-ACC-001; SEC-ACC-002; SEC-ACC-003; SEC-ACC-004; SEC-ACC-005; SEC-ACC-006; SEC-ACC-007; SEC-ACC-008 |

## 3. Corrected allocation rules

- `FR-CMP-001–007` are owned by `WP-V5-06`.
- `FR-EXT-001–004` buyer/supplier operational workflows are owned by `WP-V5-06`.
- `FR-EXT-005–010` institutional/provider workflows are owned by `WP-V5-07`.
- `DOM-010` is a domain-invariant contract owned by `WP-V5-00`; `WP-V5-02` implements the project/geography and land-eligibility behaviour that satisfies it. This is the required WP-V5-00/WP-V5-02 linkage, not duplicate primary ownership.
- `AT-059` is owned by QA card `C01` and belongs to site/land eligibility, not onboarding.
- `FR-PRJ-009` and `FR-PRJ-010` remain mapped to all semantically relevant acceptance scenarios as recorded in PRS §13 and SDD §21.
- F01 is a supporting QA card for `AT-022` guarantee-support verification in WP-V5-07; its primary implementation ownership remains governed by SDD §16.1/§22.

## 4. Serial sequence

`WP-V5-00 → WP-V5-01 → WP-V5-02 → WP-V5-03 → WP-V5-04 → WP-V5-05 → WP-V5-06 → WP-V5-07 → WP-V5-08`. A package starts only after predecessor exit evidence is accepted. Parallel implementation is not authorised by the SDD.

## 5. QA card coverage

| QA card | Primary responsibility | Scenario IDs owned |
| --- | --- | --- |
| A01 | Architecture baseline, repository status, requirement/test traceability and CI trace gate | AT-070–071; AT-083; NAT-004; NAT-016 |
| B01 | Person identity, cooperative membership and member operating profile | AT-001–002; AT-056–057 |
| B02 | Legal-form onboarding, business-name/company/other-organisation profiles and role delegation | AT-003; AT-021; AT-027; AT-044; AT-047; AT-050; AT-058; AT-081 |
| B03 | Member self-attestation and cooperative field verification | AT-014–015; AT-023 |
| C01 | Site registration, land-use authority and configurable land threshold | AT-011; AT-059; AT-078 |
| C02 | Project lifecycle, project/site/area cardinality and project funding separation | AT-006–007; AT-030; AT-061; AT-079 |
| C03 | Project-member assignment and versioned contribution scope | AT-005; AT-008; AT-025–026; AT-034–035; AT-062 |
| C04 | Tenant isolation, access control and same-physical-site tenant boundaries | AT-019; AT-029; AT-041; AT-060 |
| C05 | Spatial overlap and authority-conflict review | AT-031 |
| C06 | Activity/location/member attribution and shared allocations | AT-004; AT-009–010; AT-012; AT-032–033 |
| E01 | Evidence provenance, custody, integrity, verification, retention and export | AT-016–018; AT-020; AT-024; AT-036–040 |
| F01 | Finance, project funding, guarantee recording and reconciliation | AT-013; AT-022; AT-053; AT-072; AT-076 |
| G01 | Governance, company authority and server-side audio workflow | AT-045–046; AT-049; AT-067–069; AT-080; NAT-013 |
| O01 | Procurement, inventory, asset and operational records | AT-051–052; AT-073; AT-077 |
| P01 | Legal/operational requirement catalogue and applicability | AT-048 |
| X01 | Source projections, package exchange, institutional/TA workflows and indicator aggregation | AT-028; AT-042–043; AT-054–055; AT-063–066; AT-074–075; NAT-015 |
| R01 | Cross-cutting security, privacy, offline, reliability, availability, performance, recovery, scale, UX and observability | AT-082; NAT-001–NAT-003; NAT-005–NAT-012; NAT-014 |

## 6. Entry and exit evidence

Every work package must retain a controlled requirement baseline, fixture version, exact commands, commit/build identity, migration replay evidence, API/database/browser test results as applicable, negative tenant/security tests, evidence references, reviewer disposition and traceability update. No work-package card can mark a requirement accepted solely because code or a migration exists.


## Provenance

**Source baseline:** Symphony V5 v2.0 draft BRD, PRS, corrected SDD, synchronized master traceability matrix and reconciliation notes.  
**Generated/revised:** 14 December 2026.  
**Status:** DRAFT_PENDING_REVIEW.  
**Generation/review:** Generated or revised from the supplied v2.0 baseline; static review only unless an executed check is explicitly recorded. No formal owner approval is implied.
