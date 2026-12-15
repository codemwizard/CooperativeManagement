# WP-V5-05 — Governance and server-side audio

**Document ID:** SYMPHONY-WP-V5-05-001  
**Version:** 2.0 DRAFT  
**Date:** 13 December 2026  
**Status:** Controlled downstream draft; owner, architecture, legal/policy and QA approvals remain outstanding.  
**Authority:** BRD v2.0 → PRS v2.0 → SDD v2.0.  
**Source repository:** `Prototype.zip` supplied in this conversation; archive SHA-256 recorded in the implementation baseline.

## 1. Control

- **Specification baseline:** BRD/PRS/SDD v2.0 DRAFT
- **Implementation status:** NOT_STARTED (target V5 capability; verify before execution)
- **Serial order:** 6 of 9
- **Primary QA cards:** G01
- **Dependencies:** WP-V5-01; WP-V5-04
- **Primary ownership:** This WP is the single primary owner of the requirement IDs listed below. Supporting WPs do not share ownership.

## 2. Scope

Legal-form governance adapters, meeting records, audio jobs, transcript/translation review, decisions and policy activation.

## 3. Primary requirement coverage

`FR-GOV-001`, `FR-GOV-002`, `FR-GOV-003`, `FR-GOV-004`, `FR-GOV-005`, `FR-GOV-006`, `FR-GOV-007`, `FR-GOV-008`, `FR-GOV-009`, `FR-GOV-010`, `FR-GVC-001`, `FR-GVC-002`, `FR-GVC-003`

## 4. Acceptance coverage

`AT-046`, `AT-049`, `AT-069`, `AT-038`, `AT-067`, `AT-068`, `AT-080`, `AT-044`, `AT-056`, `AT-058`, `AT-045`, `AT-050`

## 5. Design contracts and implementation constraints

| PRS ID | SDD design location | Owning component | Persistence | Commands/events | API contract | Acceptance |
| --- | --- | --- | --- | --- | --- | --- |
| FR-GOV-001 | §4.5; §9.9; §10; §6.2–6.3; §11.1 | Governance & Policy module | `governance_profiles`; meeting/decision records; `policy_versions`; approval/audit records | `Meeting.Record`; `Audio.Upload`; `Audio.Process`; `Decision.Approve`; `Policy.Activate` / corresponding events | `/governance/*`; `/audio-jobs/*`; `/policies/{id}/activate` | AT-046, AT-049, AT-069 |
| FR-GOV-002 | §4.5; §9.9; §10; §6.2–6.3; §11.1 | Governance & Policy module | `governance_profiles`; meeting/decision records; `policy_versions`; approval/audit records | `Meeting.Record`; `Audio.Upload`; `Audio.Process`; `Decision.Approve`; `Policy.Activate` / corresponding events | `/governance/*`; `/audio-jobs/*`; `/policies/{id}/activate` | AT-038 |
| FR-GOV-003 | §4.5; §9.9; §10; §6.2–6.3; §11.1 | Governance & Policy module | `governance_profiles`; meeting/decision records; `policy_versions`; approval/audit records | `Meeting.Record`; `Audio.Upload`; `Audio.Process`; `Decision.Approve`; `Policy.Activate` / corresponding events | `/governance/*`; `/audio-jobs/*`; `/policies/{id}/activate` | AT-067 |
| FR-GOV-004 | §4.5; §9.9; §10; §6.2–6.3; §11.1 | Governance & Policy module | `governance_profiles`; meeting/decision records; `policy_versions`; approval/audit records | `Meeting.Record`; `Audio.Upload`; `Audio.Process`; `Decision.Approve`; `Policy.Activate` / corresponding events | `/governance/*`; `/audio-jobs/*`; `/policies/{id}/activate` | AT-067 |
| FR-GOV-005 | §4.5; §9.9; §10; §6.2–6.3; §11.1 | Governance & Policy module | `governance_profiles`; meeting/decision records; `policy_versions`; approval/audit records | `Meeting.Record`; `Audio.Upload`; `Audio.Process`; `Decision.Approve`; `Policy.Activate` / corresponding events | `/governance/*`; `/audio-jobs/*`; `/policies/{id}/activate` | AT-068 |
| FR-GOV-006 | §4.5; §9.9; §10; §6.2–6.3; §11.1 | Governance & Policy module | `governance_profiles`; meeting/decision records; `policy_versions`; approval/audit records | `Meeting.Record`; `Audio.Upload`; `Audio.Process`; `Decision.Approve`; `Policy.Activate` / corresponding events | `/governance/*`; `/audio-jobs/*`; `/policies/{id}/activate` | AT-068 |
| FR-GOV-007 | §4.5; §9.9; §10; §6.2–6.3; §11.1 | Governance & Policy module | `governance_profiles`; meeting/decision records; `policy_versions`; approval/audit records | `Meeting.Record`; `Audio.Upload`; `Audio.Process`; `Decision.Approve`; `Policy.Activate` / corresponding events | `/governance/*`; `/audio-jobs/*`; `/policies/{id}/activate` | AT-068 |
| FR-GOV-008 | §4.5; §9.9; §10; §6.2–6.3; §11.1 | Governance & Policy module | `governance_profiles`; meeting/decision records; `policy_versions`; approval/audit records | `Meeting.Record`; `Audio.Upload`; `Audio.Process`; `Decision.Approve`; `Policy.Activate` / corresponding events | `/governance/*`; `/audio-jobs/*`; `/policies/{id}/activate` | AT-068 |
| FR-GOV-009 | §4.5; §9.9; §10; §6.2–6.3; §11.1 | Governance & Policy module | `governance_profiles`; meeting/decision records; `policy_versions`; approval/audit records | `Meeting.Record`; `Audio.Upload`; `Audio.Process`; `Decision.Approve`; `Policy.Activate` / corresponding events | `/governance/*`; `/audio-jobs/*`; `/policies/{id}/activate` | AT-080 |
| FR-GOV-010 | §4.5; §9.9; §10; §6.2–6.3; §11.1 | Governance & Policy module | `governance_profiles`; meeting/decision records; `policy_versions`; approval/audit records | `Meeting.Record`; `Audio.Upload`; `Audio.Process`; `Decision.Approve`; `Policy.Activate` / corresponding events | `/governance/*`; `/audio-jobs/*`; `/policies/{id}/activate` | AT-068 |
| FR-GVC-001 | §4.1; §4.5; §4.8; §6.2–6.3; §11.1 | Company Governance module | `company_governance_profiles`; `company_office_holders`; `ownership_interests`; `board_resolutions`; `authority_delegations`; `signing_mandates` | `CompanyOfficer.Record`; `BoardResolution.Record`; `AuthorityDelegation.Record`; `SigningMandate.Record` / corresponding events | `/enterprise-profiles/{id}/governance/*`; `/company-authority/*` | AT-044, AT-056, AT-058, AT-069 |
| FR-GVC-002 | §4.1; §4.5; §4.8; §6.2–6.3; §11.1 | Company Governance module | `company_governance_profiles`; `company_office_holders`; `ownership_interests`; `board_resolutions`; `authority_delegations`; `signing_mandates` | `CompanyOfficer.Record`; `BoardResolution.Record`; `AuthorityDelegation.Record`; `SigningMandate.Record` / corresponding events | `/enterprise-profiles/{id}/governance/*`; `/company-authority/*` | AT-045, AT-050, AT-069 |
| FR-GVC-003 | §4.1; §4.5; §4.8; §6.2–6.3; §11.1 | Company Governance module | `company_governance_profiles`; `company_office_holders`; `ownership_interests`; `board_resolutions`; `authority_delegations`; `signing_mandates` | `CompanyOfficer.Record`; `BoardResolution.Record`; `AuthorityDelegation.Record`; `SigningMandate.Record` / corresponding events | `/enterprise-profiles/{id}/governance/*`; `/company-authority/*` | AT-045, AT-046, AT-049, AT-069 |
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
