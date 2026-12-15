# 11 — Multi-Site Project and Activity Architecture

**Document ID:** SYMPHONY-GEO-ARCH-001  
**Version:** 2.0 DRAFT  
**Date:** 14 December 2026  
**Status:** Controlled downstream draft; owner, architecture, legal/policy and QA approvals remain outstanding.  
**Authority:** BRD v2.0 → PRS v2.0 → SDD v2.0.  
**Source repository:** `Prototype.zip` supplied in this conversation; archive SHA-256 recorded in the implementation baseline.

## 1. Purpose and governing invariants

This supplement specifies project geography, site/area cardinality, land-use authority and project-initiation eligibility. The many-to-many model applies in the pilot. No one-site/one-project anchor restriction is permitted.

## 2. Canonical domain model

## 4.2 Site, area, project and activity cardinality

| Relationship | Logical cardinality | Physical representation |
|---|---|---|
| EnterpriseProfile → Project | 1:N | `projects.tenant_id`, `projects.owner_profile_id` identifies the creating/owning enterprise or member operating profile; `projects.created_by_actor_id` records the authorised human actor separately. Eligibility is assessed against `owner_profile_id`, never the officer/actor. |
| Project ↔ Site | M:N | `project_sites` bridge with tenant_id, project_id, site_id, `site_use_role` (`ELIGIBILITY_CORE`, `ACTIVITY_HUB`, `BOTH`), effective dates, authority reference and status. Only core/both associations can contribute to the creator-based eligibility assessment. |
| Site → SiteArea | 1:N | `site_areas` with site_id, geometry/description, area, use and effective dates. |
| Project ↔ SiteArea | M:N | `project_site_areas` bridge constrained to areas belonging to the linked site and project, with `area_use_role` (`ELIGIBILITY_COMPONENT`, `OPERATING_AREA`, `BOTH`) and authority reference. Only qualifying contiguous components are counted. |
| Project ↔ Person/Member | M:N | `project_assignments` with participant, role, scope reference, authority, effective dates and status. |
| Project → Activity | 1:N normal path | `activities.project_id` is set for a project-owned activity. |
| Shared Activity → Project | M:N allocation path | `shared_allocations` and `shared_allocation_lines`; one source event, multiple project allocations. |
| Activity ↔ Site/Area | M:N | `activity_locations` with site/area and occurred-at location context. |
| Activity ↔ Member/Person | M:N | `activity_participants` with assignment, role, contribution type and participation evidence. |
| Activity/Contribution → Evidence | M:N | Evidence links are typed and preserve exact evidence version. |

A project may span multiple non-contiguous sites and multiple areas. A site may host multiple projects. The pilot uses the same cardinality. The physical model must not impose an exactly-one-site or exactly-one-site-or-plot anchor.

A normal activity has one project context. A shared activity/resource/cost/output has one source event and an explicit shared-allocation root with one or more project allocation lines. In the relational model, an activity has exactly one of `project_id` or `shared_allocation_id` set; a check constraint enforces XOR. Each allocation line identifies project, share amount/quantity, unit, allocation basis, period, location scope where relevant and approval evidence. This supports both project-owned activity and shared allocation concurrently without duplicating the source event.

Activity location and participant associations are independent of project cardinality. One activity may occur on several member farms and involve several members. One member may participate in many projects and activities. Contributions, outputs, costs, labour and inputs are attributable at the member/activity/location level and roll up through explicit allocation rules.

## 3. Persistence and history

## 7.2 V5 project/geography persistence — clean model

The V5 domain schema is created directly around the many-to-many model. No single-anchor `project.site_id` or `project.plot_id` field is the canonical project geography. Use `project_sites` and `project_site_areas` association tables with tenant_id, effective dates, authority references and status.

The target persistence groups are:

| Group | Tables / structures | Essential constraints |
|---|---|---|
| Identity/legal form | `person_identities`, `enterprise_profiles`, `person_enterprise_relationships`, `memberships` | Tenant-local identity uniqueness; protected identifiers; registrar/legal-form semantics; no cross-tenant person FK. |
| Geography | `sites`, `site_areas`, `land_use_authorities` | Tenant-scoped; site area belongs to site; authority scope/period explicit; geometry history. |
| Project geography | `projects`, `project_sites`, `project_site_areas` | Project↔site M:N; project↔area M:N; all references same tenant; effective intervals valid. |
| Participation | `project_assignments`, `contribution_scope_versions`, `activity_participants`, `member_contributions` | Versioned scope; participant links scoped to tenant/project/activity; revocation state. |
| Activity | `activities`, `activity_locations`, `shared_allocations`, `shared_allocation_lines` | Activity context XOR (project_id, shared_allocation_id); location and participant M:N; allocation lines reconcile. |
| Evidence | `evidence_items`, `evidence_versions`, `evidence_acquisition_events`, `evidence_derivations`, `evidence_custody_events`, `evidence_attestations`, `evidence_verifications`, `evidence_challenges` | Immutable versions/events; append-only custody/provenance; verifier authority and assurance state. |
| Exchange | `disclosure_authorisations`, `projection_profiles`, `projection_runs`, `issued_packages`, `imported_packages`, `provider_submissions` | Source-side and recipient-side ownership separated; no foreign source-row FK; integrity and recipient binding. |

`boundary_history` is append-only and preserves each site-area geometry/boundary revision with actor, time, reason and evidence. `project_sites` and `project_site_areas` carry role, effective period, authority reference and status. A project may use multiple non-contiguous sites; a site may be used by multiple projects.

## 4. Land eligibility — DOM-010 / ADR-V5-013 / PB-02

The project-creating entity/profile must own or legally control one contiguous qualifying core site meeting the configured threshold (default 5 ha). `ELIGIBILITY_CORE` and `BOTH` associations may contribute; `ACTIVITY_HUB` associations do not. Non-contiguous parcels do not aggregate. Contiguous leased components count only where legal control is evidenced. Overlapping geometry contributes its union area once. The same site may support multiple projects if each project has its own recorded use authority.

Required records include `land_threshold_policies`, `land_eligibility_assessments` and `land_eligibility_assessment_components`, with creator, qualifying site, policy version, measured union area, contiguity result, authority evidence, geometry/method version, reviewer and outcome.

**PB-02 is closed. PB-01 remains open:** the design decision is settled, but legal sufficiency of titled/customary/lease/licence/consent evidence types is not.

## 5. Project and activity separation

Project ownership, project funding, site ownership, land-use authority, asset custody, activity participation and contribution are distinct. A normal activity has exactly one `project_id`; a shared activity has one `shared_allocation_id`, with an XOR constraint. Activity locations and participants are many-to-many. Shared allocations preserve source-event identity, allocation basis, effective period, line items and reconciliation/residuals.

## 6. API contract

Canonical route families include `/sites/*`, `/site-areas/*`, `/land-use-authorities/*`, `/projects/*`, `/projects/{id}/sites/*`, `/projects/{id}/site-areas/*`, `/land-eligibility/assessments/*`, `/activities/*` and `/shared-allocations/*`. Project activation requires a passing creator-based assessment and valid authority for required operating locations.

## 7. Acceptance coverage

Primary QA cards C01, C02, C05 and C06. AT-006, AT-007, AT-011, AT-030, AT-031, AT-059, AT-061, AT-078, AT-079 and related attribution scenarios apply. AT-059 is owned by C01.

## 8. Open gates

PB-01 land-use authority evidence legal sufficiency; PB-10 quantitative scale/performance targets. Neither reopens the closed 5 ha eligibility decision.


## Provenance

**Source baseline:** Symphony V5 v2.0 draft BRD, PRS, corrected SDD, synchronized master traceability matrix and reconciliation notes.  
**Generated/revised:** 14 December 2026.  
**Status:** DRAFT_PENDING_REVIEW.  
**Generation/review:** Generated or revised from the supplied v2.0 baseline; static review only unless an executed check is explicitly recorded. No formal owner approval is implied.
