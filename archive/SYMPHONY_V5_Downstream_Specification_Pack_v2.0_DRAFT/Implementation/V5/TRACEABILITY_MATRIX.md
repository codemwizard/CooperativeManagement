# Implementation/V5 — Traceability Matrix

**Document ID:** SYMPHONY-V5-TRACE-001  
**Version:** 2.0 DRAFT  
**Date:** 13 December 2026  
**Status:** Controlled downstream draft; owner, architecture, legal/policy and QA approvals remain outstanding.  
**Authority:** BRD v2.0 → PRS v2.0 → SDD v2.0.  
**Source repository:** `Prototype.zip` supplied in this conversation; archive SHA-256 recorded in the implementation baseline.

## 1. Authority

The root v2.0 Master Traceability Matrix CSV is the machine-readable source. This document is an implementation-facing index; it must be regenerated when that matrix changes.

## 2. Requirement-to-work-package ownership

| WP | Requirement IDs |
| --- | --- |
| WP-V5-00 | DOM-001; DOM-002; DOM-003; DOM-004; DOM-005; DOM-006; DOM-007; DOM-008; DOM-009; DOM-010 |
| WP-V5-01 | FR-ID-001; FR-ID-002; FR-ID-003; FR-ID-004; FR-ID-005; FR-ID-006; FR-ID-007; FR-ID-008; FR-ID-009; FR-ID-010; FR-ID-011; FR-ID-012; FR-ID-013; FR-ID-014; FR-ID-015; FR-ID-016; FR-ID-017; FR-ID-018; FR-ID-019; FR-ONB-001; FR-ONB-002; FR-ONB-003; FR-ONB-004; FR-ONB-005; FR-ONB-006 |
| WP-V5-02 | FR-GEO-001; FR-GEO-002; FR-GEO-003; FR-PRJ-001; FR-PRJ-002; FR-PRJ-003; FR-PRJ-004; FR-PRJ-005; FR-PRJ-006; FR-PRJ-007; FR-PRJ-008; FR-PRJ-009; FR-PRJ-010; FR-PRJ-011; FR-PRJ-012 |
| WP-V5-03 | FR-ACT-001; FR-ACT-002; FR-ACT-003; FR-SCP-001; FR-SCP-002; FR-SCP-003; FR-SCP-004; FR-SCP-005 |
| WP-V5-04 | FR-EVD-001; FR-EVD-002; FR-EVD-003; FR-EVD-004; FR-EVD-005; FR-EVD-006; FR-EVD-007; FR-EVD-008 |
| WP-V5-05 | FR-GOV-001; FR-GOV-002; FR-GOV-003; FR-GOV-004; FR-GOV-005; FR-GOV-006; FR-GOV-007; FR-GOV-008; FR-GOV-009; FR-GOV-010; FR-GVC-001; FR-GVC-002; FR-GVC-003 |
| WP-V5-06 | FR-CMP-001; FR-CMP-002; FR-CMP-003; FR-CMP-004; FR-CMP-005; FR-CMP-006; FR-CMP-007; FR-EXT-001; FR-EXT-002; FR-EXT-003; FR-EXT-004; FR-FIN-001; FR-FIN-002; FR-FIN-003; FR-FIN-004; FR-FIN-005; FR-FIN-006; FR-FIN-007; FR-FIN-008; FR-FIN-009; FR-OPS-001; FR-OPS-002; FR-OPS-003; FR-OPS-004; FR-OPS-005; FR-OPS-006; FR-OPS-007; FR-OPS-008; FR-OPS-009 |
| WP-V5-07 | FR-EXT-005; FR-EXT-006; FR-EXT-007; FR-EXT-008; FR-EXT-009; FR-EXT-010; FR-TA-001; FR-TA-002; FR-TA-003; FR-TA-004; FR-TA-005; FR-TEN-001; FR-XCH-001; FR-XCH-002; FR-XCH-003; FR-XCH-004 |
| WP-V5-08 | NFR-AUD-001; NFR-AV-001; NFR-I18N-001; NFR-MAINT-001; NFR-OBS-001; NFR-OFF-001; NFR-OFF-002; NFR-PERF-001; NFR-PORT-001; NFR-PRV-001; NFR-REC-001; NFR-REL-001; NFR-SCALE-001; NFR-SEC-001; NFR-SEC-002; NFR-UX-001; SEC-ACC-001; SEC-ACC-002; SEC-ACC-003; SEC-ACC-004; SEC-ACC-005; SEC-ACC-006; SEC-ACC-007; SEC-ACC-008 |

## 3. QA card catalogue

| Card | Responsibility | Scenario IDs |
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

## 4. Evidence rule

Every acceptance result must link to an actual test run, commit/build, environment, fixture, command, raw output and reviewer. A requirement-to-test mapping is not proof of execution.
