# WP-V5-03 — Assignment, contribution scope and activity attribution

**Document ID:** SYMPHONY-WP-V5-03-001  
**Version:** 2.0 DRAFT  
**Date:** 14 December 2026  
**Status:** Controlled downstream draft; owner, architecture, legal/policy and QA approvals remain outstanding.  
**Authority:** BRD v2.0 → PRS v2.0 → SDD v2.0.  
**Source repository:** `Prototype.zip` supplied in this conversation; archive SHA-256 recorded in the implementation baseline.

## 1. Control

Apply the [V5 process and CI remediation plan](../PROCESS_AND_CI_REMEDIATION_PLAN.md) for TDD, gate routing, candidate evidence and independent review. The plan is still pending owner adoption.

- **Specification baseline:** BRD/PRS/SDD v2.0 DRAFT
- **Implementation status:** IN_PROGRESS. Typed contribution scopes and immutable assignment versions are implemented locally. AT-009, AT-010, AT-012, AT-026, AT-032, AT-033, AT-034 and AT-035 pass locally through scenario-specific API/PostgreSQL behavior tests; AT-026 covers allowed create/read/update, out-of-scope dimensions, unauthorized roles and cross-tenant denial, while AT-034 proves immutable scope history and pre/post-effective-time version selection. No primary AT scenario remains open.
- **Serial order:** 4 of 9
- **Primary QA cards:** C03; C06
- **Dependencies:** WP-V5-01; WP-V5-02
- **Primary ownership:** This WP is the single primary owner of the requirement IDs listed below. Supporting WPs do not share ownership.

## 2. Scope

Project assignments, versioned scopes, activity locations/participants, member contributions and shared allocations.

## 3. Primary requirement coverage

`FR-ACT-001`, `FR-ACT-002`, `FR-ACT-003`, `FR-SCP-001`, `FR-SCP-002`, `FR-SCP-003`, `FR-SCP-004`, `FR-SCP-005`, `FR-PRJ-006`, `FR-PRJ-007`, `FR-PRJ-009`, `FR-PRJ-010`

## 4. Acceptance coverage

**Primary WP-V5-03 scenarios (8):** `AT-009`, `AT-010`, `AT-012`, `AT-026`, `AT-032`, `AT-033`, `AT-034`, `AT-035`.

**Supporting predecessor scenarios:** `AT-004` (WP-V5-00 project-context invariant), `AT-005`, `AT-008`, `AT-025`, `AT-057`, and `AT-062` (WP-V5-01 identity/ownership/assignment context). WP-V5-03 must consume these contracts without claiming their primary acceptance ownership.

**Cross-WP composite slices:** `AT-061` shared allocation/activity slice and `AT-079` assignment/access-policy slice. Their parent scenarios remain non-executable until the WP-V5-02, WP-V5-03 and, for AT-061, WP-V5-06 slices are integrated and run together.

See the [WP-V5-03 gate-opening dry run](../qa/WP-V5-03-START-GATE-DRY-RUN.md) for the scenario matrix and the pre-product expected-red sequence.

**Start gate:** `V5-WP-START` passed for candidate `8faab1087d92bed382eb0e7eb43bbc93c7bc46b9` (hosted run `50670657634`). Expected-red evidence is accepted as historical pre-implementation evidence. Product implementation has started. AT-010 passes locally through the real Fastify API and PostgreSQL persistence, covering source deduplication, exact reconciliation, immutable adjustment snapshots, stale-version rejection, authority denial and tenant isolation. AT-012 passes its scenario-specific Cucumber/API/PostgreSQL flow: an unlinked area is denied without activity/event writes, an authorized project-site/area link enables the activity, and an outside location is still denied. AT-009 and AT-032 pass scenario-specific Cucumber/API/PostgreSQL flows with independent location, participant, and member/location contribution quantities and evidence across two linked sites; an authorized but unlinked third area is denied without partial writes. AT-026 passes its Cucumber/API/PostgreSQL action matrix for create/read/update, denied scope dimensions and administrative requests, plus cross-tenant denial. AT-034 passes its Cucumber/API/PostgreSQL transition checks: version 1 is immutable, version 2 carries the declared effective instant, and requests before/after that instant persist scope versions 1/2. Local passes are not hosted or owner-accepted WP exit evidence. See `qa/wp-v5-03-scope-reconciliation.json` for current scenario and implementation status.

## 5. Design contracts and implementation constraints

| PRS ID | SDD design location | Owning component | Persistence | Commands/events | API contract | Acceptance |
| --- | --- | --- | --- | --- | --- | --- |
| FR-PRJ-006 | §4.2–4.3; §4.8; §6.2–6.3; §9.1–9.2; §11.1 | Project Activity Context | `activities`; `shared_allocations`; `shared_allocation_lines` | `Activity.Record`; `SharedAllocation.Create` / `ActivityRecorded`; `SharedAllocationCreated` | `/activities/*`; `/shared-allocations/*` | AT-004; AT-010 |
| FR-PRJ-007 | §4.2–4.3; §4.8; §9.2; §9.7–9.8; §11.1 | Shared Resource Allocation | `shared_allocations`; `shared_allocation_lines`; `assets`; `inventory_movements`; `cashbook_entries` | `SharedAllocation.Create`; `SharedAllocation.Adjust` / `SharedAllocationCreated`; `SharedAllocationAdjusted` | `/shared-allocations/*` | AT-010; AT-033; AT-061 allocation/activity slice |
| FR-PRJ-009 | §4.2; §4.8; §7.3; §8.2; §11.1 | Project Access Policy | `project_access_policies`; `project_assignments`; `contribution_scope_versions`; `disclosure_authorisations` | `ProjectAccessPolicy.Set`; `ProjectAssignment.Create`; `ContributionScope.Activate` / corresponding events | `/projects/{id}/access-policies/*`; `/projects/{id}/assignments/*` | AT-005; AT-028; AT-029; AT-079 access/assignment slice |
| FR-PRJ-010 | §4.2; §4.8; §6.2; §8.2; §11.1 | Cooperative Project and Member Assignment | `projects`; `project_sites`; `project_assignments`; `contribution_scope_versions` | `ProjectSite.Link`; `ProjectAssignment.Create`; `ContributionScope.Activate` / corresponding events | `/projects/{id}/sites/*`; `/projects/{id}/assignments/*` | AT-005; AT-008; AT-025; AT-026; AT-034; AT-035; AT-079 access/assignment slice |
| FR-ACT-001 | §4.2–4.3; §4.8; §6.2–6.3; §7.2; §9.1–9.2; §11.1 | Activity & Attribution module | `activities`; `activity_locations`; `activity_participants`; `member_contributions`; `shared_allocations`; `shared_allocation_lines` | `Activity.Record`; `ActivityLocation.Link`; `ActivityParticipant.Link`; `SharedAllocation.Create` / corresponding events | `/activities/*`; `/shared-allocations/*` | AT-004, AT-009, AT-032 |
| FR-ACT-002 | §4.2–4.3; §4.8; §6.2–6.3; §7.2; §9.1–9.2; §11.1 | Activity & Attribution module | `activities`; `activity_locations`; `activity_participants`; `member_contributions`; `shared_allocations`; `shared_allocation_lines` | `Activity.Record`; `ActivityLocation.Link`; `ActivityParticipant.Link`; `SharedAllocation.Create` / corresponding events | `/activities/*`; `/shared-allocations/*` | AT-008, AT-009, AT-012, AT-032 |
| FR-ACT-003 | §4.2–4.3; §4.8; §6.2–6.3; §7.2; §9.1–9.2; §11.1 | Activity & Attribution module | `activities`; `activity_locations`; `activity_participants`; `member_contributions`; `shared_allocations`; `shared_allocation_lines` | `Activity.Record`; `ActivityLocation.Link`; `ActivityParticipant.Link`; `SharedAllocation.Create` / corresponding events | `/activities/*`; `/shared-allocations/*` | AT-009, AT-010, AT-032, AT-033 |
| FR-SCP-001 | §4.3; §4.8; §6.2–6.3; §8.2; §12; §11.1 | Participation & Scope module | `project_assignments`; `contribution_scope_versions` | `ProjectAssignment.Create`; `ContributionScope.Activate`; `ContributionScope.Revoke` / corresponding events | `/projects/{id}/assignments/*`; `/contribution-scopes/*` | AT-026, AT-057 |
| FR-SCP-002 | §4.3; §4.8; §6.2–6.3; §8.2; §12; §11.1 | Participation & Scope module | `project_assignments`; `contribution_scope_versions` | `ProjectAssignment.Create`; `ContributionScope.Activate`; `ContributionScope.Revoke` / corresponding events | `/projects/{id}/assignments/*`; `/contribution-scopes/*` | AT-026, AT-034 |
| FR-SCP-003 | §4.3; §4.8; §6.2–6.3; §8.2; §12; §11.1 | Participation & Scope module | `project_assignments`; `contribution_scope_versions` | `ProjectAssignment.Create`; `ContributionScope.Activate`; `ContributionScope.Revoke` / corresponding events | `/projects/{id}/assignments/*`; `/contribution-scopes/*` | AT-026 |
| FR-SCP-004 | §4.3; §4.8; §6.2–6.3; §8.2; §12; §11.1 | Participation & Scope module | `project_assignments`; `contribution_scope_versions` | `ProjectAssignment.Create`; `ContributionScope.Activate`; `ContributionScope.Revoke` / corresponding events | `/projects/{id}/assignments/*`; `/contribution-scopes/*` | AT-035 |
| FR-SCP-005 | §4.3; §4.8; §6.2–6.3; §8.2; §12; §11.1 | Participation & Scope module | `project_assignments`; `contribution_scope_versions` | `ProjectAssignment.Create`; `ContributionScope.Activate`; `ContributionScope.Revoke` / corresponding events | `/projects/{id}/assignments/*`; `/contribution-scopes/*` | AT-026, AT-034 |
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
