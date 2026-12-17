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
- **Implementation status:** NOT_STARTED; next in serial order after accepted WP-V5-00 and WP-V5-01 development exits. Its WP-specific expected-red evidence and hosted `V5-WP-START` check remain entry prerequisites; no WP-V5-02 product behavior change is claimed.
- **Serial order:** 3 of 9
- **Primary QA cards:** C01; C02; C05
- **Dependencies:** WP-V5-00; WP-V5-01
- **Primary ownership:** This WP is the single primary owner of the requirement IDs listed below. Supporting WPs do not share ownership.

## 2. Scope

Site/area model, land-use authority, ProjectSite/ProjectSiteArea, project lifecycle and overlap review.

## 3. Primary requirement coverage

`FR-GEO-001`, `FR-GEO-002`, `FR-GEO-003`, `FR-PRJ-001`, `FR-PRJ-002`, `FR-PRJ-003`, `FR-PRJ-004`, `FR-PRJ-005`, `FR-PRJ-006`, `FR-PRJ-007`, `FR-PRJ-008`, `FR-PRJ-009`, `FR-PRJ-010`, `FR-PRJ-011`, `FR-PRJ-012`

**Supporting invariant:** `DOM-010` is primarily owned by WP-V5-00; this package implements the project/geography eligibility behaviour that satisfies it.

## 4. Acceptance coverage

`AT-006`, `AT-007`, `AT-012`, `AT-030`, `AT-060`, `AT-011`, `AT-031`, `AT-059`, `AT-078`, `AT-061`, `AT-013`, `AT-004`, `AT-010`, `AT-033`, `AT-079`, `AT-005`, `AT-028`, `AT-029`, `AT-008`, `AT-025`, `AT-026`, `AT-034`, `AT-035`, `AT-063`, `AT-066`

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
| FR-PRJ-005 | §4.2; §4.8; §6.2–6.3; §11.1 | Project Configuration | `projects`; `project_funding_arrangements`; `project_budgets`; `project_responsible_parties` | `Project.Configure` / `ProjectConfigured` | `/projects/*`; `/projects/{id}/funding/*`; `/projects/{id}/responsible-parties/*` | AT-013; AT-061 |
| FR-PRJ-006 | §4.2–4.3; §4.8; §6.2–6.3; §9.1–9.2; §11.1 | Project Activity Context | `activities`; `shared_allocations`; `shared_allocation_lines` | `Activity.Record`; `SharedAllocation.Create` / `ActivityRecorded`; `SharedAllocationCreated` | `/activities/*`; `/shared-allocations/*` | AT-004; AT-010 |
| FR-PRJ-007 | §4.2–4.3; §4.8; §9.2; §9.7–9.8; §11.1 | Shared Resource Allocation | `shared_allocations`; `shared_allocation_lines`; `assets`; `inventory_movements`; `cashbook_entries` | `SharedAllocation.Create`; `SharedAllocation.Adjust` / `SharedAllocationCreated`; `SharedAllocationAdjusted` | `/shared-allocations/*` | AT-010; AT-033; AT-061 |
| FR-PRJ-008 | §4.2; §4.8; §6.2–6.4; §11.1 | Project Lifecycle | `projects`; `project_lifecycle_events`; `project_sites`; `land_use_authorities`; `land_eligibility_assessments` | `Project.Activate`; `Project.StatusTransition` / `ProjectActivated`; `ProjectStatusChanged` | `/projects/{id}/activate`; `/projects/{id}/lifecycle` | AT-079 |
| FR-PRJ-009 | §4.2; §4.8; §7.3; §8.2; §11.1 | Project Access Policy | `project_access_policies`; `project_assignments`; `contribution_scope_versions`; `disclosure_authorisations` | `ProjectAccessPolicy.Set`; `ProjectAssignment.Create`; `ContributionScope.Activate` / corresponding events | `/projects/{id}/access-policies/*`; `/projects/{id}/assignments/*` | AT-005; AT-028; AT-029; AT-079 |
| FR-PRJ-010 | §4.2; §4.8; §6.2; §8.2; §11.1 | Cooperative Project and Member Assignment | `projects`; `project_sites`; `project_assignments`; `contribution_scope_versions` | `ProjectSite.Link`; `ProjectAssignment.Create`; `ContributionScope.Activate` / corresponding events | `/projects/{id}/sites/*`; `/projects/{id}/assignments/*` | AT-005; AT-008; AT-025; AT-026; AT-034; AT-035; AT-079 |
| FR-PRJ-011 | §3; §4.7–4.8; §8.3; §11.2 | Source-Generated Project Projection | `disclosure_authorisations`; `projection_profiles`; `projection_runs`; `issued_packages` | `Disclosure.Authorise`; `Projection.Run`; `Package.Issue` / corresponding events | `/exchange/disclosures/*`; `/exchange/projection-profiles/*`; `/exchange/projection-runs/*`; `/exchange/packages/*` | AT-028; AT-063 |
| FR-PRJ-012 | §3.3; §4.7–4.8; §8.5; §11.2 | TA/Remediation Project Workflow | `provider_assignments`; `provider_submissions`; `projection_runs`; `imported_packages` | `ProviderSubmission.Create`; `Submission.Review` / corresponding events | `/provider/tasks/*`; `/provider/submissions/*` | AT-066 |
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
