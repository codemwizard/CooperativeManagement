# WP-V5-02 — Sites, land authority and project geography

**Document ID:** SYMPHONY-WP-V5-02-001  
**Version:** 2.0 DRAFT  
**Date:** 14 December 2026  
**Status:** Controlled downstream draft; owner, architecture, legal/policy and QA approvals remain outstanding.  
**Authority:** BRD v2.0 → PRS v2.0 → SDD v2.0.  
**Source repository:** `Prototype.zip` supplied in this conversation; archive SHA-256 recorded in the implementation baseline.

## 1. Control

Apply the [V5 process and CI remediation plan](../PROCESS_AND_CI_REMEDIATION_PLAN.md) for TDD, gate routing, candidate evidence and independent review. The plan is still pending owner adoption.

- **Specification baseline:** BRD/PRS/SDD v2.0 DRAFT
- **Implementation status:** IN_PROGRESS; WP-V5-00 and WP-V5-01 development exits are accepted, the WP-specific expected-red evidence was accepted, and hosted `V5-WP-START` passed on start-gate candidate `25aa504fd4d6353db45e0c146bd1d62cc89b17be` (run `50526759902`). Hosted preflight and the seven-scenario implementation behavior suite passed on candidate `7fa8135c40ad744a578b097885047990d95027f9` (run `50575116201`); Phase 0 and full legacy E2E jobs also passed, while restricted-role DB and Phase 1 regression jobs failed. The corrected ownership/scope mapping and current start preflight passed locally on 20 December 2026. Implementation measures site/area geometry through PostGIS geography and selects the largest contiguous creator-controlled core component; it records a sourced, effective-dated version 2 of the PRS default 5 ha threshold (PB-02 is closed), while retaining version 1 as historical provisional policy. Assessment components, reasons, overlap findings and authority checks are persisted. Project cancellation is now supported from `planned` as a terminal lifecycle state, in addition to the tested activation/pause/resume/complete/close path. Site/area enrolment has reversible, schema-versioned capture-only water-source and site-custodian contact records; those records assert no water rights or legal responsibility. Authority evidence remains `pending_review`; holder attestations are self-reported and do not claim legal sufficiency. The seven primary AT scenarios have exact phrase-bound Cucumber behavior steps against PostgreSQL/PostGIS; the latest local run passed 7 scenarios / 42 steps, with AT-059 executing nine spatial eligibility cases. The separate PostgreSQL/PostGIS integration test covers the WP-owned AT-061 GEO slice (shared site, separate project associations/authorities/funding) and AT-079 lifecycle slice (valid sequence, invalid transition rejection, append-only history and retained geography/evidence); those parent scenarios remain pending downstream integrated acceptance. AT-007 covers its geography/funding slice; costs, stock and activity isolation remain with AT-061/WP-V5-03/WP-V5-06 integrated acceptance. AT-078 has capture-only water/responsibility coverage. WP02-DEC-01, 03 and 04 remain open for authority acceptance and durable water/responsibility contracts; WP02-DEC-05 and 06 remain open for specialist review of lifecycle rules and spatial precision. WP exit is not claimed.
- **Serial order:** 3 of 9
- **Primary QA cards:** C01; C02; C05
- **Dependencies:** WP-V5-00; WP-V5-01
- **Primary ownership:** This WP is the single primary owner of the requirement IDs listed below. Supporting WPs do not share ownership.

## 2. Scope

Site/area model, land-use authority, ProjectSite/ProjectSiteArea, project lifecycle and overlap review.

## 3. Primary requirement coverage

`FR-GEO-001`, `FR-GEO-002`, `FR-GEO-003`, `FR-PRJ-001`, `FR-PRJ-002`, `FR-PRJ-003`, `FR-PRJ-004`, `FR-PRJ-008`

**Requirements assigned to later WPs:** `FR-PRJ-005` (WP-V5-06), `FR-PRJ-006` and `FR-PRJ-007` (WP-V5-03), `FR-PRJ-009` and `FR-PRJ-010` (WP-V5-03), and `FR-PRJ-011` and `FR-PRJ-012` (WP-V5-07). WP-V5-02 provides the geography/lifecycle prerequisites only.

**Supporting invariant:** `DOM-010` is primarily owned by WP-V5-00; this package implements the project/geography eligibility behaviour that satisfies it.

## 4. Acceptance coverage

**Primary WP-V5-02 acceptance:** `AT-006`, `AT-007`, `AT-011`, `AT-030`, `AT-031`, `AT-059`, `AT-078`.

**Cross-WP composites (WP-V5-02 slice only):** `AT-061` (geography slice; funding and allocation slices are carried to WP-V5-03/WP-V5-06) and `AT-079` (lifecycle slice; access-policy and assignment slices are carried to WP-V5-03). Parent scenarios do not pass until all slices are integrated.

**Supporting regressions, not WP-V5-02 ownership:** `AT-004`, `AT-005`, `AT-008`, `AT-012`, `AT-025`, `AT-026`, `AT-028`, `AT-029`, `AT-033`, `AT-034`, `AT-035`, `AT-060`.

**Moved to owning WPs:** `AT-010` → WP-V5-03; `AT-013` → WP-V5-06; `AT-063` and `AT-066` → WP-V5-07. See the [AT carry-forward register](../../AT_Review_and_Carry-Forwards/V5-AT-CARRY-FORWARD-REGISTER.md) and [scenario resolution](../../AT_Review_and_Carry-Forwards/WP-V5-02-AT-Scenario-Resolution.md).

## 5. Design contracts and implementation constraints

| PRS ID | SDD design location | Owning component | Persistence | Commands/events | API contract | Acceptance |
| --- | --- | --- | --- | --- | --- | --- |
| FR-GEO-001 | §4.2; §4.6; §7.2; §7.4; §6.2–6.3; §11.1 | Land & Geography module | `sites`; `site_areas`; `land_use_authorities`; `land_threshold_policies`; `land_eligibility_assessments`; `land_eligibility_assessment_components` | `Site.Create`; `SiteArea.Create`; `LandUseAuthority.Record`; `LandEligibility.Assess` / corresponding events | `/sites/*`; `/site-areas/*`; `/land-use-authorities/*`; `/land-eligibility/assessments/*` | AT-006, AT-007, AT-012, AT-030, AT-060 |
| FR-GEO-002 | §4.2; §4.6; §7.2; §7.4; §6.2–6.3; §11.1 | Land & Geography module | `sites`; `site_areas`; `land_use_authorities`; `land_threshold_policies`; `land_eligibility_assessments`; `land_eligibility_assessment_components` | `Site.Create`; `SiteArea.Create`; `LandUseAuthority.Record`; `LandEligibility.Assess` / corresponding events | `/sites/*`; `/site-areas/*`; `/land-use-authorities/*`; `/land-eligibility/assessments/*` | AT-011; AT-030; AT-031; AT-059; AT-060; AT-078 |
| FR-GEO-003 | §4.2; §4.6; §7.2; §7.4; §6.2–6.3; §11.1 | Land & Geography module | `sites`; `site_areas`; `land_use_authorities`; `land_threshold_policies`; `land_eligibility_assessments`; `land_eligibility_assessment_components` | `Site.Create`; `SiteArea.Create`; `LandUseAuthority.Record`; `LandEligibility.Assess` / corresponding events | `/sites/*`; `/site-areas/*`; `/land-use-authorities/*`; `/land-eligibility/assessments/*` | AT-011, AT-031 |
| FR-PRJ-001 | §4.2; §4.8; §6.2–6.3; §11.1 | Project & Site Registration | `sites`; `site_areas`; `land_use_authorities` | `Site.Create`; `SiteArea.Create`; `LandUseAuthority.Record` / corresponding events | `/sites/*`; `/site-areas/*`; `/land-use-authorities/*` | AT-078 |
| FR-PRJ-002 | §4.2; §4.8; §6.2–6.3; §11.1 | Site Area Management | `sites`; `site_areas`; `boundary_history` | `SiteArea.Create`; `SiteArea.BoundaryChange` / corresponding events | `/sites/{id}/areas/*`; `/site-areas/*` | AT-078 |
| FR-PRJ-003 | §4.2; §4.6; §7.4; §6.2–6.3; §11.1 | Project Lifecycle & Eligibility | `projects.owner_profile_id`; `projects.created_by_actor_id`; `project_sites`; `land_eligibility_assessments`; `land_threshold_policies` | `Project.Create`; `LandEligibility.Assess`; `Project.Activate` / `ProjectCreated`; `LandEligibilityAssessed`; `ProjectActivated` | `/projects/*`; `/land-eligibility/assessments/*`; `/projects/{id}/activate` | AT-006; AT-030; AT-059 |
| FR-PRJ-004 | §4.2; §4.6; §7.4; §6.2–6.3; §11.1 | Project-Site Association | `project_sites.site_use_role`; `project_site_areas.area_use_role`; `land_use_authorities`; `land_eligibility_assessment_components` | `ProjectSite.Link`; `ProjectSiteArea.Link`; `LandEligibility.Assess` when role is core/both / corresponding events | `/projects/{id}/sites/*`; `/projects/{id}/site-areas/*`; `/land-eligibility/assessments/*` | AT-006; AT-007; AT-030; AT-059; AT-061 |
| FR-PRJ-008 | §4.2; §4.8; §6.2–6.4; §11.1 | Project Lifecycle | `projects`; `project_lifecycle_events`; `project_sites`; `land_use_authorities`; `land_eligibility_assessments` | `Project.Activate`; `Project.StatusTransition` / `ProjectActivated`; `ProjectStatusChanged` | `/projects/{id}/activate`; `/projects/{id}/lifecycle` | AT-079 |
## 6. Entry criteria

- All predecessor WPs have accepted exit evidence.
- v2.0 core documents and this WP are approved for implementation; no conflicting core revision exists.
- Synthetic fixtures, test environment and migration sequence are versioned.
- Relevant PB/DEP gates are classified; live-only blockers do not prevent permitted synthetic development.

## 7. Exit criteria

- Every primary requirement has implemented domain/API/persistence behaviour and a passing acceptance scenario.
- Tenant, authority, idempotency, history and negative-path invariants are demonstrated at the relevant boundaries.
- Migrations replay cleanly from a clean database and preserve Phase 1 foundations.
- No scenario is skipped or mocked in a way that invalidates its acceptance claim.
- Evidence bundle is complete and independently reviewable.

## 8. Required evidence

Commit/build ID; migration IDs and replay result; API/database/browser integration tests; all listed AT/NAT results; negative tenant/security tests; environment/configuration; fixture version; exact commands; logs/reports; reviewer; accepted exceptions; traceability update.

## 9. Stop conditions

Stop if a requirement has no testable contract, if a cross-tenant source-data path appears, if authority is inferred from a role label, if append-only history is rewritten, if an unapproved numeric threshold is enforced, or if a live external dependency is represented as approved without evidence.


## Provenance

**Source baseline:** Symphony V5 v2.0 draft BRD, PRS, corrected SDD, synchronized master traceability matrix and reconciliation notes.  
**Generated/revised:** 14 December 2026.  
**Status:** DRAFT_PENDING_REVIEW.  
**Generation/review:** Generated or revised from the supplied v2.0 baseline; static review only unless an executed check is explicitly recorded. No formal owner approval is implied.
