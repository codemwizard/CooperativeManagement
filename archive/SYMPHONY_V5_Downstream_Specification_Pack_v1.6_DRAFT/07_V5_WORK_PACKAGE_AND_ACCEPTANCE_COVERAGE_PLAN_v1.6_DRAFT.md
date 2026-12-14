# 07 — V5 Work Package and Acceptance Coverage Plan

**Document ID:** SYMPHONY-WP-PLAN-001  
**Version:** 1.6 DRAFT  
**Date:** 13 December 2026  
**Authority:** SDD v1.6 §16.2 and §22; PRS v1.6 §13–14.  
**Execution rule:** Serial only. No parallel implementation is authorised.

## 1. Controlling sequence

`WP-V5-00 → WP-V5-01 → WP-V5-02 → WP-V5-03 → WP-V5-04 → WP-V5-05 → WP-V5-06 → WP-V5-07 → WP-V5-08`

A package cannot start until its predecessor's entry criteria and exit evidence are accepted. Legal/commercial/live-provider blockers gate only the affected activation; they do not defer unrelated work that can proceed with synthetic/configurable inputs.

## 2. Work-package ownership

| Work package | Scope | Primary QA cards | Dependencies | Exit gate |
|---|---|---|---|---|
| WP-V5-00 — Architecture and tenant foundation | Tenant/domain invariants; command/event conventions; audit and trace validator; build baseline. | A01 | None | architecture baseline, tenant-boundary tests, schema conventions and trace gate accepted. |
| WP-V5-01 — Person, membership and legal-form identity | Tenant-local natural persons, member operating profile, cooperative membership, business-name/company/other-organisation branches, authority relationships. | B01; B02; B03 | WP-V5-00 | identity/legal-form separation and membership/attestation workflows pass; no project/site auto-created at enrolment. |
| WP-V5-02 — Sites, land authority and project geography | Tenant-local sites/areas; many-to-many project/site/area links; land-use authority; spatial overlap review; project lifecycle. | C01; C02; C05 | WP-V5-00; WP-V5-01 | multi-site and multi-project same-site tests pass; 5 ha rule remains configurable and unenforced until eligibility basis approved. |
| WP-V5-03 — Assignment, contribution scope and activity attribution | Assignments separate from membership; versioned contribution scope; activity locations/participants; shared allocations. | C03; C06 | WP-V5-01; WP-V5-02 | scope version/revocation/offline reauthorisation and activity allocation tests pass. |
| WP-V5-04 — Evidence and assurance | Evidence identity/version, acquisition, provenance, custody, integrity, attestation, internal/independent verification, correction, retention and export. | E01 | WP-V5-00; WP-V5-01 | provenance/custody/integrity and assurance-state tests pass; retention/legal open gates remain scoped. |
| WP-V5-05 — Governance and server-side audio | Legal-form adapters; meetings; governance resolutions; audio upload; server-side transcription/translation/extraction; human approval. | G01 | WP-V5-01; WP-V5-04 | legal-form authority tests and audio lifecycle pass using approved synthetic corpora; provider/accuracy/residency gates tracked separately. |
| WP-V5-06 — Operations, finance and commercial workflows | Procurement, inventory, assets, production, lots, buyer/supplier, cashbook, business plans and guarantee workflow with simulated/configurable inputs. | O01; F01 | WP-V5-02; WP-V5-03; WP-V5-04 | operational/financial records reconcile to project context; no money movement or live guarantee authority implied. |
| WP-V5-07 — Controlled exchange and institutional/provider workflows | Source-side projections; snapshot packages; recipient imports; indicator aggregation; TA/VVB/lender/buyer/sponsor requests and returned submissions. | X01 | WP-V5-00; WP-V5-01; WP-V5-04; WP-V5-06 | C4 negative tests, projection/package lifecycle, recipient-copy and remediation-return tests pass. |
| WP-V5-08 — Cross-cutting hardening and NFR acceptance | Security/privacy; offline sync; reliability; availability; performance; scale; recovery; UX; observability; export portability; final trace. | R01 | WP-V5-00 through WP-V5-07 | all approved NFR thresholds and release gates evidenced; unresolved numeric targets block affected release claims. |

## 3. QA card ownership

The QA cards below are the single primary owners defined by PRS §14.3. A work package may contain multiple QA cards; supporting cards do not become duplicate primary owners.

| Card | Primary responsibility | Owned scenarios |
|---|---|---|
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

## 4. Requirement ownership gap requiring explicit closure

SDD §22 does not allocate FR-CMP-001–007 to an owning work package. The Master Traceability Matrix marks WP-V5-06 as a **proposed** allocation only, not an approved owner. Before WP-V5-06 starts, the owner must confirm whether the compliance catalogue/applicability/development-action capability belongs in WP-V5-06 or a separate work package and amend SDD §22 accordingly. Do not silently treat the proposed placement as settled.

## 5. Acceptance scenario coverage

All 83 AT scenarios (AT-001–AT-083) are retained from PRS v1.6 and assigned to one primary QA card. All 16 NAT procedures (NAT-001–NAT-016) are assigned to the card specified in the PRS. Executable Gherkin feature files are generated under `Implementation/V5/qa/features/` from the exact PRS scenario text. The feature files are specifications, not evidence of test execution or passing implementation.

## 6. Entry/exit evidence requirements

Every WP must have:

- approved scope and requirement list;
- exact upstream dependencies and dependency exit evidence;
- code commit/build identifier and migration identifiers;
- executable tests and test-run IDs;
- environment/configuration and synthetic fixture version;
- negative/security tests where applicable;
- evidence references, reviewer, acceptance decision and unresolved exceptions;
- traceability update to the Master Traceability Matrix.

A WP cannot be marked accepted solely because its code is present or unit tests pass. Required integration/BDD/API/database tests must run at the boundary described by the PRS/SDD.

## 7. Current baseline

The supplied Prototype.zip contains Phase 1 implementation only. V5 implementation status is `NOT_STARTED`. No WP has an implementation pass or evidence package. This plan is a future serial execution plan, not a claim of current progress.
