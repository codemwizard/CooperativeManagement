# WP-V5-05 — Governance and server-side audio

**Document ID:** SYMPHONY-WP-V5-05-001  
**Version:** 2.0 DRAFT  
**Date:** 14 December 2026  
**Status:** Controlled downstream draft; owner, architecture, legal/policy and QA approvals remain outstanding.  
**Authority:** BRD v2.0 → PRS v2.0 → SDD v2.0.  
**Source repository:** `Prototype.zip` supplied in this conversation; archive SHA-256 recorded in the implementation baseline.

## 1. Control

Apply the [V5 process and CI remediation plan](../PROCESS_AND_CI_REMEDIATION_PLAN.md) for TDD, gate routing, candidate evidence and independent review. The plan is still pending owner adoption.

- **Specification baseline:** BRD/PRS/SDD v2.0 DRAFT
- **Current lifecycle:** Development exit `ACCEPTED` by the Product Owner on 2026-12-31 for candidate `3c49c409985bef4a0f6e22b3f1e2853a50adf979`, following exact-candidate independent review and hosted CI run `52878360961` (start gate and expected-red pointer verified; 7/7 primary scenarios passed; Phase 0/Phase 1 regression passed). CI metadata records workflow head `c67e94001005fb4973aff17b96c4de900331ee9c`, separately bound in the exit manifest. This lifecycle note does not approve the draft BRD/PRS/SDD or separate provider, privacy, QA/UAT, pilot or release gates. WP-V5-06 is cleared to begin its own scope reconciliation and start gate only. See [runtime validation](../../../../evidence/v5/wp-v5-05/runtime-validation.md) and the [UAT/QA-to-Staging Readiness Register](../UAT_QA_TO_STAGING_READINESS_REGISTER.md).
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
| FR-GOV-001 | §4.5; §9.9; §10; §6.2–6.3; §11.1 | Governance & Policy module | `governance_profiles`; meeting/decision records; `policy_versions`; approval/audit records | `Meeting.Record`; `Audio.Upload`; `Audio.Process`; `Decision.Approve`; `Policy.Activate` / corresponding events | `/governance/*`; `/audio-jobs/*`; `/policies/{id}/activate` | AT-046; AT-049; AT-069 |
| FR-GOV-002 | §4.5; §9.9; §10; §6.2–6.3; §11.1 | Governance & Policy module | `governance_profiles`; meeting/decision records; `policy_versions`; approval/audit records | `Meeting.Record`; `Audio.Upload`; `Audio.Process`; `Decision.Approve`; `Policy.Activate` / corresponding events | `/governance/*`; `/audio-jobs/*`; `/policies/{id}/activate` | AT-038 |
| FR-GOV-003 | §4.5; §9.9; §10; §6.2–6.3; §11.1 | Governance & Policy module | `governance_profiles`; meeting/decision records; `policy_versions`; approval/audit records | `Meeting.Record`; `Audio.Upload`; `Audio.Process`; `Decision.Approve`; `Policy.Activate` / corresponding events | `/governance/*`; `/audio-jobs/*`; `/policies/{id}/activate` | AT-067 |
| FR-GOV-004 | §4.5; §9.9; §10; §6.2–6.3; §11.1 | Governance & Policy module | `governance_profiles`; meeting/decision records; `policy_versions`; approval/audit records | `Meeting.Record`; `Audio.Upload`; `Audio.Process`; `Decision.Approve`; `Policy.Activate` / corresponding events | `/governance/*`; `/audio-jobs/*`; `/policies/{id}/activate` | AT-067 |
| FR-GOV-005 | §4.5; §9.9; §10; §6.2–6.3; §11.1 | Governance & Policy module | `governance_profiles`; meeting/decision records; `policy_versions`; approval/audit records | `Meeting.Record`; `Audio.Upload`; `Audio.Process`; `Decision.Approve`; `Policy.Activate` / corresponding events | `/governance/*`; `/audio-jobs/*`; `/policies/{id}/activate` | AT-068 |
| FR-GOV-006 | §4.5; §9.9; §10; §6.2–6.3; §11.1 | Governance & Policy module | `governance_profiles`; meeting/decision records; `policy_versions`; approval/audit records | `Meeting.Record`; `Audio.Upload`; `Audio.Process`; `Decision.Approve`; `Policy.Activate` / corresponding events | `/governance/*`; `/audio-jobs/*`; `/policies/{id}/activate` | AT-068 |
| FR-GOV-007 | §4.5; §4.8; §6.2–6.4; §10; §11.1 | Human Transcript and Translation Review | `meeting_audio_records`; `audio_processing_jobs`; `transcript_versions`; `transcript_review_events`; `candidate_decisions` | `Audio.Upload`; `Audio.Process`; `Transcript.Review` / `AudioUploaded`; `AudioProcessed`; `TranscriptReviewed` | `/governance/transcripts/*/review`; `/audio-jobs/*` | AT-068 |
| FR-GOV-008 | §4.5; §9.9; §10; §6.2–6.3; §11.1 | Governance & Policy module | `governance_profiles`; meeting/decision records; `policy_versions`; approval/audit records | `Meeting.Record`; `Audio.Upload`; `Audio.Process`; `Decision.Approve`; `Policy.Activate` / corresponding events | `/governance/*`; `/audio-jobs/*`; `/policies/{id}/activate` | AT-068 |
| FR-GOV-009 | §4.5; §9.9; §10; §6.2–6.3; §11.1 | Governance & Policy module | `governance_profiles`; meeting/decision records; `policy_versions`; approval/audit records | `Meeting.Record`; `Audio.Upload`; `Audio.Process`; `Decision.Approve`; `Policy.Activate` / corresponding events | `/governance/*`; `/audio-jobs/*`; `/policies/{id}/activate` | AT-080 |
| FR-GOV-010 | §4.5; §9.9; §10; §6.2–6.3; §11.1 | Governance & Policy module | `governance_profiles`; meeting/decision records; `policy_versions`; approval/audit records | `Meeting.Record`; `Audio.Upload`; `Audio.Process`; `Decision.Approve`; `Policy.Activate` / corresponding events | `/governance/*`; `/audio-jobs/*`; `/policies/{id}/activate` | AT-068 |
| FR-GVC-001 | §4.1; §4.5; §4.8; §6.2–6.3; §11.1 | Company Governance module | `company_governance_profiles`; `company_office_holders`; `ownership_interests`; `board_resolutions`; `authority_delegations`; `signing_mandates` | `CompanyOfficer.Record`; `BoardResolution.Record`; `AuthorityDelegation.Record`; `SigningMandate.Record` / corresponding events | `/enterprise-profiles/{id}/governance/*`; `/company-authority/*` | AT-044, AT-056, AT-058, AT-069 |
| FR-GVC-002 | §4.1; §4.5; §4.8; §6.2–6.3; §11.1 | Company Governance module | `company_governance_profiles`; `company_office_holders`; `ownership_interests`; `board_resolutions`; `authority_delegations`; `signing_mandates` | `CompanyOfficer.Record`; `BoardResolution.Record`; `AuthorityDelegation.Record`; `SigningMandate.Record` / corresponding events | `/enterprise-profiles/{id}/governance/*`; `/company-authority/*` | AT-045, AT-050, AT-069 |
| FR-GVC-003 | §4.1; §4.5; §4.8; §6.2–6.3; §11.1 | Company Governance module | `company_governance_profiles`; `company_office_holders`; `ownership_interests`; `board_resolutions`; `authority_delegations`; `signing_mandates` | `CompanyOfficer.Record`; `BoardResolution.Record`; `AuthorityDelegation.Record`; `SigningMandate.Record` / corresponding events | `/enterprise-profiles/{id}/governance/*`; `/company-authority/*` | AT-045, AT-046, AT-049, AT-069 |


## 5.1 Transcript review and candidate-decision controls

- Persist `candidate_decisions` and `transcript_review_events` as tenant-local design elements; retain transcript version identity and review history.
- Use `Transcript.Review` / `TranscriptReviewed` as the review command/event contract.
- A human review must bind to the exact derived transcript version reviewed; a later transcript correction creates a new version and does not rewrite the prior review.
- Candidate decisions remain drafts/proposals. Transcript review does not automatically adopt a candidate as an approved resolution.
- Adoption/approval requires the separate human authority and governance process defined by the applicable legal-form rules; preserve actor, authority, time, source meeting and decision-version history.
- Server-side audio processing preserves the original recording and records job/provider/model/version and processing provenance; provider selection, residency, retention, accuracy and pricing remain open approval gates.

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
