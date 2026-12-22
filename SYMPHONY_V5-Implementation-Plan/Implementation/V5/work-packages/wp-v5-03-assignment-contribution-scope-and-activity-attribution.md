# WP-V5-03 — Assignment, contribution scope and activity attribution

**Document ID:** SYMPHONY-WP-V5-03-001  
**Version:** 2.0 DRAFT  
**Date:** 14 December 2026  
**Status:** Controlled downstream specification draft; WP-V5-03 development exit is accepted. Formal baseline and release approvals remain separate.
**Authority:** BRD v2.0 → PRS v2.0 → SDD v2.0.  
**Source repository:** `Prototype.zip` supplied in this conversation; archive SHA-256 recorded in the implementation baseline.

## 1. Control

Apply the [V5 process and CI remediation plan](../PROCESS_AND_CI_REMEDIATION_PLAN.md) for TDD, gate routing, candidate evidence and independent review. The WP-V5-03-specific gate and owner exit decision are recorded in this card and `evidence/v5/wp-v5-03/`; broader process-plan ratification remains separate.

- **Specification baseline:** BRD/PRS/SDD v2.0 DRAFT
- **Implementation status:** DEVELOPMENT EXIT ACCEPTED (independent review `evidence/v5/wp-v5-03/review/review-record.md` and owner exit decision `evidence/v5/wp-v5-03/candidate/exit-decision.md`, signed by Mwiza, recorded against candidate `c9a4a19f9ff4f125ea0b232d838624e7fa1a6728` and hosted CI `cbaf2ce5294f8b6fe26f336fa892207a895cc7e3` in `CI-Results/WP-V5-03_CI/WP-V5-03-Closeout-PASS/`). All 8 primary scenarios (`AT-009`, `AT-010`, `AT-012`, `AT-026`, `AT-032`, `AT-033`, `AT-034`, `AT-035`) pass (41/41 steps, zero skipped) both locally and in hosted CI. WP-V5-04 is cleared to proceed in serial order. Formal BRD/PRS/SDD and QA/UAT/release approvals remain separate.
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

**Start gate & closeout:** `V5-WP-START` passed for start-gate candidate `8faab1087d92bed382eb0e7eb43bbc93c7bc46b9` (hosted run `50670657634`), and expected-red evidence is retained as historical pre-implementation evidence. Hosted closeout CI passed on `cbaf2ce5294f8b6fe26f336fa892207a895cc7e3` (`CI-Results/WP-V5-03_CI/WP-V5-03-Closeout-PASS/`), independent review and owner exit decision (`evidence/v5/wp-v5-03/candidate/exit-decision.md`, signed by Mwiza) are accepted on `c9a4a19f9ff4f125ea0b232d838624e7fa1a6728`. See `qa/wp-v5-03-scope-reconciliation.json` and `evidence/v5/wp-v5-03/`.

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
**Status:** DRAFT_PENDING_FORMAL_BASELINE_APPROVAL.
**Generation/review:** Generated or revised from the supplied v2.0 baseline. WP-V5-03 development exit is separately accepted in its evidence bundle; this document does not approve the broader BRD/PRS/SDD baseline or release.
