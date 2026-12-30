# WP-V5-01 — Person, membership and legal-form identity

**Document ID:** SYMPHONY-WP-V5-01-001  
**Version:** 2.0 DRAFT  
**Date:** 14 December 2026  
**Status:** Controlled downstream draft; owner, architecture, legal/policy and QA approvals remain outstanding.  
**Authority:** BRD v2.0 → PRS v2.0 → SDD v2.0.  
**Source repository:** `Prototype.zip` supplied in this conversation; archive SHA-256 recorded in the implementation baseline.

## 1. Control

Apply the [V5 process and CI remediation plan](../PROCESS_AND_CI_REMEDIATION_PLAN.md) for TDD and gate controls and the [WP exit evidence and closeout process](../WP_EXIT_EVIDENCE_AND_CLOSEOUT_PROCESS.md) for the candidate evidence manifest, independent review and exit decision. WP-V5-01 progress and evidence disposition are recorded in the [implementation closeout](../WP-V5-01-IMPLEMENTATION-CLOSEOUT.md); the controlled specification baseline retains its separate draft/approval status.

- **Specification baseline:** BRD/PRS/SDD v2.0 DRAFT
- **Implementation status:** DEVELOPMENT EXIT ACCEPTED (independent review `evidence/v5/wp-v5-01/review/review-record.md` and owner exit decision `evidence/v5/wp-v5-01/candidate/exit-decision.md`, signed by Mwiza, recorded against candidate `cb8187c5fac267f69f7aa2fce35408f8ab3682dc` and hosted CI `7e1608c4f2f3f9bf380548087b2816fcd3cae254`). See [implementation closeout](../WP-V5-01-IMPLEMENTATION-CLOSEOUT.md) and [exit evidence manifest](../../../../../evidence/v5/wp-v5-01/manifest/exit-evidence-manifest.json). Formal specification, QA/UAT and release/live-provider approvals remain separate.
- **Serial order:** 2 of 9
- **Primary QA cards:** B01; B02; B03
- **Dependencies:** WP-V5-00
- **Primary ownership:** This WP is the single primary owner of the requirement IDs listed below. Supporting WPs do not share ownership.

## 2. Scope

Person identity, member operating profile, membership, business-name/company/other organisation onboarding, authority relationships.

## 3. Primary requirement coverage

`FR-ID-001`, `FR-ID-002`, `FR-ID-003`, `FR-ID-004`, `FR-ID-005`, `FR-ID-006`, `FR-ID-007`, `FR-ID-008`, `FR-ID-009`, `FR-ID-010`, `FR-ID-011`, `FR-ID-012`, `FR-ID-013`, `FR-ID-014`, `FR-ID-015`, `FR-ID-016`, `FR-ID-017`, `FR-ID-018`, `FR-ID-019`, `FR-ONB-001`, `FR-ONB-002`, `FR-ONB-003`, `FR-ONB-004`, `FR-ONB-005`, `FR-ONB-006`

## 4. Acceptance coverage

`AT-001`, `AT-056`, `AT-081`, `AT-057`, `AT-002`, `AT-014`, `AT-023`, `AT-050`, `AT-049`, `AT-003`, `AT-021`, `AT-058`, `AT-027`, `AT-015`, `AT-005`, `AT-008`, `AT-025`, `AT-029`, `AT-062`, `AT-028`, `AT-044`, `AT-047`

## 5. Design contracts and implementation constraints

| PRS ID | SDD design location | Owning component | Persistence | Commands/events | API contract | Acceptance |
| --- | --- | --- | --- | --- | --- | --- |
| FR-ID-001 | §4.1; §4.8; §6.2–6.3; §11.1 | Identity & Enterprise module | `person_identities`; `enterprise_profiles`; `person_enterprise_relationships`; `memberships` | `Person.Enrol`; `Membership.Create`; `MemberProfile.Create`; `EnterpriseProfile.Register` / corresponding events | `/identity/*`; `/memberships/*`; `/enterprise-profiles/*` | AT-001, AT-056 |
| FR-ID-002 | §4.1; §4.8; §6.2–6.3; §11.1 | Identity & Enterprise module | `person_identities`; `enterprise_profiles`; `person_enterprise_relationships`; `memberships` | `Person.Enrol`; `Membership.Create`; `MemberProfile.Create`; `EnterpriseProfile.Register` / corresponding events | `/identity/*`; `/memberships/*`; `/enterprise-profiles/*` | AT-056 |
| FR-ID-003 | §4.1; §4.8; §6.2–6.3; §11.1 | Identity & Enterprise module | `person_identities`; `enterprise_profiles`; `person_enterprise_relationships`; `memberships` | `Person.Enrol`; `Membership.Create`; `MemberProfile.Create`; `EnterpriseProfile.Register` / corresponding events | `/identity/*`; `/memberships/*`; `/enterprise-profiles/*` | AT-081 |
| FR-ID-004 | §4.1; §4.8; §6.2–6.3; §11.1 | Identity & Enterprise module | `person_identities`; `enterprise_profiles`; `person_enterprise_relationships`; `memberships` | `Person.Enrol`; `Membership.Create`; `MemberProfile.Create`; `EnterpriseProfile.Register` / corresponding events | `/identity/*`; `/memberships/*`; `/enterprise-profiles/*` | AT-001, AT-057 |
| FR-ID-005 | §4.1; §4.8; §6.2–6.3; §11.1 | Identity & Enterprise module | `person_identities`; `enterprise_profiles`; `person_enterprise_relationships`; `memberships` | `Person.Enrol`; `Membership.Create`; `MemberProfile.Create`; `EnterpriseProfile.Register` / corresponding events | `/identity/*`; `/memberships/*`; `/enterprise-profiles/*` | AT-002, AT-057 |
| FR-ID-006 | §4.1; §4.8; §6.2–6.3; §11.1 | Identity & Enterprise module | `person_identities`; `enterprise_profiles`; `person_enterprise_relationships`; `memberships` | `Person.Enrol`; `Membership.Create`; `MemberProfile.Create`; `EnterpriseProfile.Register` / corresponding events | `/identity/*`; `/memberships/*`; `/enterprise-profiles/*` | AT-014, AT-023 |
| FR-ID-007 | §4.1; §4.8; §6.2–6.3; §11.1 | Identity & Enterprise module | `person_identities`; `enterprise_profiles`; `person_enterprise_relationships`; `memberships` | `Person.Enrol`; `Membership.Create`; `MemberProfile.Create`; `EnterpriseProfile.Register` / corresponding events | `/identity/*`; `/memberships/*`; `/enterprise-profiles/*` | AT-050 |
| FR-ID-008 | §4.1; §4.8; §6.2–6.3; §11.1 | Identity & Enterprise module | `person_identities`; `enterprise_profiles`; `person_enterprise_relationships`; `memberships` | `Person.Enrol`; `Membership.Create`; `MemberProfile.Create`; `EnterpriseProfile.Register` / corresponding events | `/identity/*`; `/memberships/*`; `/enterprise-profiles/*` | AT-049 |
| FR-ID-009 | §4.1; §4.8; §6.2–6.3; §11.1 | Identity & Enterprise module | `person_identities`; `enterprise_profiles`; `person_enterprise_relationships`; `memberships` | `Person.Enrol`; `Membership.Create`; `MemberProfile.Create`; `EnterpriseProfile.Register` / corresponding events | `/identity/*`; `/memberships/*`; `/enterprise-profiles/*` | AT-003, AT-021, AT-058 |
| FR-ID-010 | §4.1; §4.8; §6.2–6.3; §11.1 | Identity & Enterprise module | `person_identities`; `enterprise_profiles`; `person_enterprise_relationships`; `memberships` | `Person.Enrol`; `Membership.Create`; `MemberProfile.Create`; `EnterpriseProfile.Register` / corresponding events | `/identity/*`; `/memberships/*`; `/enterprise-profiles/*` | AT-003, AT-056 |
| FR-ID-011 | §4.1; §4.8; §6.2–6.3; §11.1 | Identity & Enterprise module | `person_identities`; `enterprise_profiles`; `person_enterprise_relationships`; `memberships` | `Person.Enrol`; `Membership.Create`; `MemberProfile.Create`; `EnterpriseProfile.Register` / corresponding events | `/identity/*`; `/memberships/*`; `/enterprise-profiles/*` | AT-021, AT-027, AT-058 |
| FR-ID-012 | §4.1; §4.8; §6.2–6.3; §11.1 | Identity & Enterprise module | `person_identities`; `enterprise_profiles`; `person_enterprise_relationships`; `memberships` | `Person.Enrol`; `Membership.Create`; `MemberProfile.Create`; `EnterpriseProfile.Register` / corresponding events | `/identity/*`; `/memberships/*`; `/enterprise-profiles/*` | AT-014, AT-023 |
| FR-ID-013 | §4.1; §4.8; §6.2–6.3; §11.1 | Identity & Enterprise module | `person_identities`; `enterprise_profiles`; `person_enterprise_relationships`; `memberships` | `Person.Enrol`; `Membership.Create`; `MemberProfile.Create`; `EnterpriseProfile.Register` / corresponding events | `/identity/*`; `/memberships/*`; `/enterprise-profiles/*` | AT-015, AT-023 |
| FR-ID-014 | §4.1; §4.8; §6.2–6.3; §11.1 | Identity & Enterprise module | `person_identities`; `enterprise_profiles`; `person_enterprise_relationships`; `memberships` | `Person.Enrol`; `Membership.Create`; `MemberProfile.Create`; `EnterpriseProfile.Register` / corresponding events | `/identity/*`; `/memberships/*`; `/enterprise-profiles/*` | AT-005, AT-008, AT-025 |
| FR-ID-015 | §4.1; §4.8; §6.2–6.3; §11.1 | Identity & Enterprise module | `person_identities`; `enterprise_profiles`; `person_enterprise_relationships`; `memberships` | `Person.Enrol`; `Membership.Create`; `MemberProfile.Create`; `EnterpriseProfile.Register` / corresponding events | `/identity/*`; `/memberships/*`; `/enterprise-profiles/*` | AT-005, AT-025 |
| FR-ID-016 | §4.1; §4.8; §6.2–6.3; §11.1 | Identity & Enterprise module | `person_identities`; `enterprise_profiles`; `person_enterprise_relationships`; `memberships` | `Person.Enrol`; `Membership.Create`; `MemberProfile.Create`; `EnterpriseProfile.Register` / corresponding events | `/identity/*`; `/memberships/*`; `/enterprise-profiles/*` | AT-005, AT-008, AT-025 |
| FR-ID-017 | §4.1; §4.8; §6.2–6.3; §11.1 | Identity & Enterprise module | `person_identities`; `enterprise_profiles`; `person_enterprise_relationships`; `memberships` | `Person.Enrol`; `Membership.Create`; `MemberProfile.Create`; `EnterpriseProfile.Register` / corresponding events | `/identity/*`; `/memberships/*`; `/enterprise-profiles/*` | AT-027 |
| FR-ID-018 | §4.1; §4.8; §6.2–6.3; §11.1 | Identity & Enterprise module | `person_identities`; `enterprise_profiles`; `person_enterprise_relationships`; `memberships` | `Person.Enrol`; `Membership.Create`; `MemberProfile.Create`; `EnterpriseProfile.Register` / corresponding events | `/identity/*`; `/memberships/*`; `/enterprise-profiles/*` | AT-029, AT-062 |
| FR-ID-019 | §4.1; §4.8; §6.2–6.3; §11.1 | Identity & Enterprise module | `person_identities`; `enterprise_profiles`; `person_enterprise_relationships`; `memberships` | `Person.Enrol`; `Membership.Create`; `MemberProfile.Create`; `EnterpriseProfile.Register` / corresponding events | `/identity/*`; `/memberships/*`; `/enterprise-profiles/*` | AT-028, AT-062 |
| FR-ONB-001 | §4.5; §9.6; §6.2–6.3; §11.1 | Onboarding & Applicability module | `requirement_catalogue_entries`; onboarding/identity evidence; `requirement_applicability_assessments` | `RequirementApplicability.Evaluate`; onboarding evidence commands / corresponding events | `/onboarding/cases/*`; `/onboarding/cases/{id}/persons/*`; `/onboarding/bank-account-verifications/*`; `/onboarding/credit-bureau-consents/*`; `/requirement-catalogue/*`; `/compliance/applicability/*` | AT-002; AT-003; AT-021 |
| FR-ONB-002 | §4.5; §9.6; §6.2–6.3; §11.1 | Onboarding & Applicability module | `requirement_catalogue_entries`; onboarding/identity evidence; `requirement_applicability_assessments` | `RequirementApplicability.Evaluate`; onboarding evidence commands / corresponding events | `/onboarding/cases/*`; `/onboarding/cases/{id}/persons/*`; `/onboarding/bank-account-verifications/*`; `/onboarding/credit-bureau-consents/*`; `/requirement-catalogue/*`; `/compliance/applicability/*` | AT-003, AT-058 |
| FR-ONB-003 | §4.5; §9.6; §6.2–6.3; §11.1 | Onboarding & Applicability module | `requirement_catalogue_entries`; onboarding/identity evidence; `requirement_applicability_assessments` | `RequirementApplicability.Evaluate`; onboarding evidence commands / corresponding events | `/onboarding/cases/*`; `/onboarding/cases/{id}/persons/*`; `/onboarding/bank-account-verifications/*`; `/onboarding/credit-bureau-consents/*`; `/requirement-catalogue/*`; `/compliance/applicability/*` | AT-021, AT-044 |
| FR-ONB-004 | §4.5; §9.6; §6.2–6.3; §11.1 | Onboarding & Applicability module | `requirement_catalogue_entries`; onboarding/identity evidence; `requirement_applicability_assessments` | `RequirementApplicability.Evaluate`; onboarding evidence commands / corresponding events | `/onboarding/cases/*`; `/onboarding/cases/{id}/persons/*`; `/onboarding/bank-account-verifications/*`; `/onboarding/credit-bureau-consents/*`; `/requirement-catalogue/*`; `/compliance/applicability/*` | AT-047 |
| FR-ONB-005 | §4.5; §9.6; §6.2–6.3; §11.1 | Onboarding & Applicability module | `requirement_catalogue_entries`; onboarding/identity evidence; `requirement_applicability_assessments` | `RequirementApplicability.Evaluate`; onboarding evidence commands / corresponding events | `/onboarding/cases/*`; `/onboarding/cases/{id}/persons/*`; `/onboarding/bank-account-verifications/*`; `/onboarding/credit-bureau-consents/*`; `/requirement-catalogue/*`; `/compliance/applicability/*` | AT-047 |
| FR-ONB-006 | §4.5; §9.6; §6.2–6.3; §11.1 | Onboarding & Applicability module | `requirement_catalogue_entries`; onboarding/identity evidence; `requirement_applicability_assessments` | `RequirementApplicability.Evaluate`; onboarding evidence commands / corresponding events | `/onboarding/cases/*`; `/onboarding/cases/{id}/persons/*`; `/onboarding/bank-account-verifications/*`; `/onboarding/credit-bureau-consents/*`; `/requirement-catalogue/*`; `/compliance/applicability/*` | AT-002 |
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

## WP-V5-01 R001 re-entry addendum

R001 adds acceptance scenarios AT-084 and AT-085 under the recorded owner disposition. The pre-existing 21-scenario WP-V5-01 gate, signed exit, review, and expected-red evidence remain unchanged.

| Scenario | Requirement mapping | QA card | Re-entry implementation boundary |
|---|---|---|---|
| AT-084 | FR-ID-012; FR-ID-015; FR-ONB-001; SEC-ACC-001 | B01 | Bind only an authenticated user who already has an active tenant-local user/person link and membership profile. Retries reuse one binding. Revocation appends a binding version. This slice does not create a person, membership, profile, enterprise, tenant, invitation, recovery flow, or identity proof. |
| AT-085 | FR-ID-010; FR-ID-006; SEC-ACC-002 | B03 | Add append-only role/effective-period versions linked to an admitted evidence version in the same tenant. Resolve by requested role and evaluation time. Revoked, future, expired, disputed, unsupported, or multiple matching relationships deny access. |

The repository now uses the effective authority resolver for company-governance writes and delegation issuance. The migration uses forced tenant RLS, composite tenant FKs, exact evidence-version linkage, and application insert-only grants. R001 regression, independent-review, and owner-exit evidence are recorded under `evidence/v5/wp-v5-01/re-entry/r001/`; hosted WP01 CI later passed all 23 selected scenarios on run `52664040276`.
