# WP-V5-00 — Architecture and tenant foundation

**Document ID:** SYMPHONY-WP-V5-00-001  
**Version:** 2.1 IMPLEMENTATION CANDIDATE
**Date:** 14 December 2026  
**Status:** Controlled downstream draft; owner, architecture, legal/policy and QA approvals remain outstanding.  
**Authority:** BRD v2.0 → PRS v2.0 → SDD v2.0.  
**Source repository:** `Prototype.zip` supplied in this conversation; archive SHA-256 recorded in the implementation baseline.

## 1. Control

Apply the [V5 process and CI remediation plan](../PROCESS_AND_CI_REMEDIATION_PLAN.md) for TDD, gate routing, candidate evidence and independent review. The plan is still pending owner adoption.

- **Specification baseline:** BRD/PRS/SDD v2.0 DRAFT
- **Implementation status:** DEVELOPMENT EXIT ACCEPTED; READY TO PUSH (hosted start check runs on push)
- **Serial order:** 1 of 9
- **Primary QA cards:** A01
- **Dependencies:** None
- **Primary ownership:** This WP is the single primary owner of the requirement IDs listed below. Supporting WPs do not share ownership.

## 2. Scope

Domain boundaries, tenant invariants, command/event contracts, schema conventions, audit and trace gate.

## 3. Primary requirement coverage

`DOM-001`, `DOM-002`, `DOM-003`, `DOM-004`, `DOM-005`, `DOM-006`, `DOM-007`, `DOM-008`, `DOM-009`, `DOM-010`

## 4. Acceptance coverage

`AT-004`, `AT-010`, `AT-006`, `AT-007`, `AT-001`, `AT-008`, `AT-062`, `AT-066`, `AT-022`, `AT-030`, `AT-059`

## 5. Design contracts and implementation constraints

| PRS ID | SDD design location | Owning component | Persistence | Commands/events | API contract | Acceptance |
| --- | --- | --- | --- | --- | --- | --- |
| DOM-001 | §4.2–4.7; §7; §9 | Domain invariants | Relevant tenant-local aggregates, bridge tables, ledger and policy constraints | Commands/events of the owning domain; invariant enforced at transaction boundary | Owning domain APIs; no independent endpoint where invariant-only | AT-004, AT-010 |
| DOM-002 | §4.2–4.7; §7; §9 | Domain invariants | Relevant tenant-local aggregates, bridge tables, ledger and policy constraints | Commands/events of the owning domain; invariant enforced at transaction boundary | Owning domain APIs; no independent endpoint where invariant-only | AT-006 |
| DOM-003 | §4.2–4.7; §7; §9 | Domain invariants | Relevant tenant-local aggregates, bridge tables, ledger and policy constraints | Commands/events of the owning domain; invariant enforced at transaction boundary | Owning domain APIs; no independent endpoint where invariant-only | AT-007 |
| DOM-004 | §4.2–4.7; §7; §9 | Domain invariants | Relevant tenant-local aggregates, bridge tables, ledger and policy constraints | Commands/events of the owning domain; invariant enforced at transaction boundary | Owning domain APIs; no independent endpoint where invariant-only | AT-007 |
| DOM-005 | §4.2–4.7; §7; §9 | Domain invariants | Relevant tenant-local aggregates, bridge tables, ledger and policy constraints | Commands/events of the owning domain; invariant enforced at transaction boundary | Owning domain APIs; no independent endpoint where invariant-only | AT-001 |
| DOM-006 | §4.2–4.7; §7; §9 | Domain invariants | Relevant tenant-local aggregates, bridge tables, ledger and policy constraints | Commands/events of the owning domain; invariant enforced at transaction boundary | Owning domain APIs; no independent endpoint where invariant-only | AT-008, AT-062 |
| DOM-007 | §4.2–4.7; §7; §9 | Domain invariants | Relevant tenant-local aggregates, bridge tables, ledger and policy constraints | Commands/events of the owning domain; invariant enforced at transaction boundary | Owning domain APIs; no independent endpoint where invariant-only | AT-066 |
| DOM-008 | §4.2–4.7; §7; §9 | Domain invariants | Relevant tenant-local aggregates, bridge tables, ledger and policy constraints | Commands/events of the owning domain; invariant enforced at transaction boundary | Owning domain APIs; no independent endpoint where invariant-only | AT-010 |
| DOM-009 | §4.2–4.7; §7; §9 | Domain invariants | Relevant tenant-local aggregates, bridge tables, ledger and policy constraints | Commands/events of the owning domain; invariant enforced at transaction boundary | Owning domain APIs; no independent endpoint where invariant-only | AT-022 |
| DOM-010 | §4.2; §4.6; §7.4; §9.1; §6.2; §11.1 | Land eligibility invariant | `projects.owner_profile_id`; `project_sites.site_use_role`; `project_site_areas.area_use_role`; `land_threshold_policies`; `land_eligibility_assessments`; `land_eligibility_assessment_components`; `land_use_authorities` | `LandEligibility.Assess`; `Project.Activate` / `LandEligibilityAssessed`; `ProjectActivated` | `/land-eligibility/assessments/*`; `/projects/{id}/activate` | AT-006; AT-030; AT-059 |
## 6. Entry criteria

- All predecessor WPs have accepted exit evidence.
- v2.0 core documents and this WP are approved for implementation; no conflicting core revision exists.
- Synthetic fixtures, test environment and migration sequence are versioned.
- Relevant PB/DEP gates are classified; live-only blockers do not prevent permitted synthetic development.

## 7. Exit criteria

- The WP-owned shared contracts for DOM-001 through DOM-010 are implemented and covered by executable invariant tests; the requirement-to-product handoffs in the scope reconciliation are explicit.
- AT-004 exercises the real shared command boundary and proves missing operational context is rejected before business writes. Its production Activity command/API acceptance remains owned by WP-V5-03.
- Tenant ownership, trusted principal, idempotency, transaction atomicity, append-only event behavior, and negative tenant-isolation paths are exercised at the shared boundaries.
- Additive schema conventions and Phase 1 compatibility are preserved; migration replay and the Phase 0/Phase 1 regression gates pass on the candidate commit.
- Required WP-V5-00 evidence is complete, bound to the candidate commit, and retrievable from the local development evidence store.
- The independent follow-up review passed for local foundation closeout, and the owner directed acceptance of the development exit. Formal specification approvals, QA/UAT policy decisions, hosted start verification, and downstream product acceptance remain separate.

The full set of acceptance scenarios listed in Section 4 covers product outcomes owned by later WPs. Those scenarios remain in the canonical inventory and are not claimed as completed by WP-V5-00. The exact boundary and ownership mapping is recorded in `qa/wp-v5-00-scope-reconciliation.json`.

See the [implementation closeout](../WP-V5-00-IMPLEMENTATION-CLOSEOUT.md) for provisional development defaults, the local-versus-hosted evidence distinction, and the independent-review checklist.

## 8. Required evidence

Commit/build ID; migration IDs and replay result; API/database/browser integration tests; all listed AT/NAT results; negative tenant/security tests; environment/configuration; fixture version; exact commands; logs/reports; reviewer; accepted exceptions; traceability update.

## 9. Stop conditions

Stop if a requirement has no testable contract, if a cross-tenant source-data path appears, if authority is inferred from a role label, if append-only history is rewritten, if an unapproved numeric threshold is enforced, or if a live external dependency is represented as approved without evidence.


## Provenance

**Source baseline:** Symphony V5 v2.0 draft BRD, PRS, corrected SDD, synchronized master traceability matrix and reconciliation notes.  
**Generated/revised:** 14 December 2026.  
**Status:** DEVELOPMENT_EXIT_ACCEPTED; hosted start check, formal specification approvals, and QA/UAT/release decisions remain separate.
**Generation/review:** Revised for development closeout after the independent follow-up review and owner direction. No formal BRD/PRS/SDD approval or release authorization is implied.
