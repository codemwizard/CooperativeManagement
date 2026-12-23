# WP-V5-07 — Controlled exchange and institutional/provider workflows

**Document ID:** SYMPHONY-WP-V5-07-001  
**Version:** 2.0 DRAFT  
**Date:** 14 December 2026  
**Status:** Controlled downstream draft; owner, architecture, legal/policy and QA approvals remain outstanding.  
**Authority:** BRD v2.0 → PRS v2.0 → SDD v2.0.  
**Source repository:** `Prototype.zip` supplied in this conversation; archive SHA-256 recorded in the implementation baseline.

## 1. Control

Apply the [V5 process and CI remediation plan](../PROCESS_AND_CI_REMEDIATION_PLAN.md) for TDD, gate routing, candidate evidence and independent review. The plan is still pending owner adoption.

- **Specification baseline:** BRD/PRS/SDD v2.0 DRAFT
- **Implementation status:** NOT_STARTED (target V5 capability; verify before execution)
- **Serial order:** 8 of 9
- **Primary QA cards:** X01; F01 (for `AT-022` guarantee-support verification)
- **Dependencies:** WP-V5-00; WP-V5-01; WP-V5-04; WP-V5-06
- **Primary ownership:** This WP is the single primary owner of the requirement IDs listed below. Supporting WPs do not share ownership.

## 2. Scope

Source-side projections, snapshot packages, recipient imports, indicator aggregation, TA/VVB/lender requests, affiliation and guarantee-support records (`FR-EXT-005–010`) using simulated inputs, and returned submissions.

## 3. Primary requirement coverage

`FR-EXT-005`, `FR-EXT-006`, `FR-EXT-007`, `FR-EXT-008`, `FR-EXT-009`, `FR-EXT-010`, `FR-TA-001`, `FR-TA-002`, `FR-TA-003`, `FR-TA-004`, `FR-TA-005`, `FR-TEN-001`, `FR-XCH-001`, `FR-XCH-002`, `FR-XCH-003`, `FR-XCH-004`, `FR-PRJ-011`, `FR-PRJ-012`

## 4. Acceptance coverage

`AT-020`, `AT-040`, `AT-065`, `AT-074`, `AT-055`, `AT-075`, `AT-022`, `AT-066`, `AT-054`, `AT-041`, `AT-060`, `AT-063`, `AT-064`, `AT-028`, `AT-042`, `AT-043`

`AT-013` is owned by WP-V5-06/F01. WP-V5-07 may consume its facility outputs as a downstream monitoring dependency; this card does not claim AT-013 acceptance ownership.

**VVB provider-tenant elaboration for AT-066:** an institution creates a task from its portfolio workflow and issues a minimized, authorized projection to the VVB's own tenant. The VVB user authenticates only in that provider tenant. The task and returned submission carry opaque source projection/task references, provider organization and user attribution, activity and exact evidence versions, scope, team role history, applicable registration/accreditation evidence, conflict declarations and independent-review attribution. The source institution reviews/imports the submission; it does not grant the provider access to source rows. Record verifier engagement history for all activities and resolve a versioned project assurance profile before dispatch. Apply no global validation/verification reuse block; enforce the Zambia SI No. 5 of 2026 regulation 26 prohibition when applicable, and enforce any additional green-bond or program restriction only where that framework applies. A project cannot override an applicable mandatory rule. These are implementation requirements for the existing AT-066 boundary; the current scenario remains unexecutable and requires QA review of its expanded assertions before acceptance is claimed.

**Assigned AT-016 implementation:** WP-V5-07 owns implementation of the separate-provider-tenant VVB exchange required by AT-016: institution-authorized projection/task, provider-side finding and source-side import. WP-V5-04 retains AT-016 as its primary acceptance scenario and supplies the versioned assurance profile and verifier-engagement evaluation consumed by the exchange. AT-024 remains WP-V5-04's verifier-authority and configurable-policy scenario. AT-063/AT-066 provide WP-V5-07's own projection and provider-workflow acceptance evidence.

**WP-V5-04 closeout handoff:** Product Owner direction defers AT-016 implementation and passing acceptance evidence to this WP under CF-EG-09. This is a closeout review exception for WP-V5-04, not a transfer of canonical AT ownership: WP-V5-04 keeps AT-016 as primary acceptance owner and must reopen integrated acceptance after this WP's provider-tenant exchange is delivered. The assigned scope is a WP-V5-07 implementation obligation and must be completed alongside its AT-063/AT-066 acceptance work.

**Carry-forward tracking:** The shared policy applicability and VVB exchange scope is recorded as CF-EG-09 in the [carry-forward assessment](../../AT_Review_and_Carry-Forwards/SYMPHONY_V5_Evidence_Governance_Institutional_Confidence_Carry_Forward_Assessment.md) and [register](../../AT_Review_and_Carry-Forwards/V5-AT-CARRY-FORWARD-REGISTER.md). WP-V5-07 owns the AT-016 provider-tenant exchange implementation and AT-063/AT-066 acceptance; WP-V5-04 retains the AT-016 primary acceptance contract and supplies assurance-policy evaluation.

## 5. Design contracts and implementation constraints

| PRS ID | SDD design location | Owning component | Persistence | Commands/events | API contract | Acceptance |
| --- | --- | --- | --- | --- | --- | --- |
| FR-PRJ-011 | §3; §4.7–4.8; §8.3; §11.2 | Source-Generated Project Projection | `disclosure_authorisations`; `projection_profiles`; `projection_runs`; `issued_packages` | `Disclosure.Authorise`; `Projection.Run`; `Package.Issue` / corresponding events | `/exchange/disclosures/*`; `/exchange/projection-profiles/*`; `/exchange/projection-runs/*`; `/exchange/packages/*` | AT-028; AT-063 |
| FR-PRJ-012 | §3.3; §4.7–4.8; §8.5; §11.2 | TA/Remediation Project Workflow | `provider_assignments`; `provider_submissions`; `projection_runs`; `imported_packages` | `ProviderSubmission.Create`; `Submission.Review` / corresponding events | `/provider/tasks/*`; `/provider/submissions/*` | AT-066 |
| FR-EXT-005 | §3; §4.7–4.8; §8.3–8.5; §11.2; §6.2–6.3 | Source-Generated Partner Projection/Package | `disclosure_authorisations`; `projection_profiles`; `projection_runs`; `issued_packages`; `imported_packages` | `Disclosure.Authorise`; `Projection.Run`; `Package.Issue/Import` / corresponding events | `/exchange/disclosures/*`; `/exchange/projection-profiles/*`; `/exchange/projection-runs/*`; `/exchange/packages/*` | AT-020; AT-040; AT-065 |
| FR-EXT-006 | §4.8; §9.5.1; §11.2; §6.2–6.3 | Lender Evidence Request and Dossier | `lender_evidence_requests`; `lender_dossiers`; `lender_review_events`; `lender_questions`; `lender_responses`; `lender_decision_status_records` | `LenderEvidenceRequest.Record`; `LenderDossier.Assemble`; `LenderQuestion.Record`; `LenderResponse.Record`; `LenderDecisionStatus.Record` / corresponding events | `/lender-workflows/requests/*`; `/lender-workflows/dossiers/*`; `/lender-workflows/questions/*`; `/lender-workflows/responses/*`; `/lender-workflows/decision-status/*` | AT-074 |
| FR-EXT-007 | §4.8; §9.5.1; §9.8; §11.1; §6.2–6.3 | Facility Monitoring Evidence | `facility_records`; `facility_monitoring_events`; `facility_covenant_observations` | `FacilityMonitoringEvent.Record` / `FacilityMonitoringEventRecorded` | `/facilities/*`; `/facility-monitoring/*` | AT-013 facility-output dependency only; primary AT-013 owner is WP-V5-06/F01 |
| FR-EXT-008 | §4.8; §9.5.1; §9.5; §11.1; §6.2–6.3 | Sponsor Cohort and Outcome Indicators | `sponsor_cohorts`; `funded_interventions`; `indicator_definitions`; `indicator_observations`; `indicator_reports` | `SponsorCohort.Record`; `FundedIntervention.Record`; `IndicatorDefinition.Publish`; `IndicatorObservation.Record`; `IndicatorReport.Generate` / corresponding events | `/sponsor-cohorts/*`; `/funded-interventions/*`; `/indicators/definitions/*`; `/indicators/observations/*`; `/indicator-reports/*` | AT-055 |
| FR-EXT-009 | §4.1; §4.8; §9.5.1; §11.1; §6.2–6.3 | Agreement-Scoped Enterprise Affiliation | `enterprise_affiliations`; `affiliation_agreements`; `affiliation_events` | `Affiliation.Propose`; `Affiliation.Approve`; `Affiliation.End` / corresponding events | `/affiliations/*` | AT-075 |
| FR-EXT-010 | §4.8; §9.5.1; §9.8; §6.2–6.3; §11.1 | Cooperative Guarantee Support Record | `guarantee_support_records`; `guarantee_instruments`; `guarantee_obligations`; `guarantee_events` | `GuaranteeSupport.Record` / `GuaranteeSupportRecorded`; no guarantee-issuance command | `/guarantee-support/*` | AT-022 |
| FR-TA-001 | §3.3; §4.7–4.8; §6.2–6.4; §7.3; §8.5; §11.2 | TA/Remediation Case and Provider Assignment | `ta_remediation_cases`; `provider_assignments`; `disclosure_authorisations`; opaque task/exchange references | `TARemediationCase.Create`; `ProviderAssignment.Create` / `TARemediationCaseCreated`; `ProviderAssignmentCreated` | `/provider/assignments/*`; `/provider/tasks/*`; `/exchange/disclosures/*` | AT-066; AT-075 |
| FR-TA-002 | §3.3; §4.7–4.8; §6.2–6.4; §7.3; §8.3–8.5; §11.2 | Provider-Side Task Workspace | `provider_assignments`; `projection_runs`; `issued_packages`; `imported_packages`; task-scoped materials | `ProviderAssignment.Create`; `Projection.Run`; `Package.Issue/Import` / corresponding events | `/provider/tasks/*`; `/recipient/projections/*`; `/recipient/packages/*` | AT-066; AT-075 |
| FR-TA-003 | §3.3; §4.7–4.8; §6.2–6.4; §7.3; §8.5; §11.2 | Provider Submission and Beneficiary Review | `provider_assignments`; `provider_submissions`; source-side review/audit events | `ProviderSubmission.Create`; `Submission.Review` / `ProviderSubmissionReceived`; `ProviderSubmissionReviewed` | `/provider/submissions/*`; source-side cooperative workflow | AT-054; AT-066 |
| FR-TA-004 | §3.3; §4.7–4.8; §6.2–6.4; §7.3; §8.5; §11.2 | Provider Assignment Expiry and Revocation | `provider_assignments`; `provider_submissions`; disclosure authorisation status and access history | `ProviderAssignment.Revoke`; `Disclosure.Revoke` / `ProviderAssignmentRevoked`; `DisclosureRevoked` | `/provider/assignments/*`; `/exchange/disclosures/*`; `/provider/tasks/*` | AT-066 |
| FR-TA-005 | §3.3; §4.1; §4.4; §4.7–4.8; §6.2–6.4; §8.5; §11.2 | Assisted Capture Attribution | `provider_submissions`; evidence acquisition metadata; submitter/confirming actor and source/channel | `ProviderSubmission.Create`; `Evidence.Acquire`; explicit beneficiary confirmation where applicable / corresponding events | `/provider/submissions/*`; `/evidence/*` | AT-054 |
| FR-TEN-001 | §3; §4.7; §7.3; §8; §14; §11.2 | Tenant Security module | Tenant composite keys, RLS policies, disclosure authorisations, audit events; no foreign source-row references | Policy evaluation and tenant-boundary middleware / access-denied audit events | All tenant-local APIs; `/exchange/disclosures/*`; `/exchange/projection-profiles/*`; `/exchange/projection-runs/*`; `/exchange/packages/*`; `/recipient/projections/*`; `/recipient/packages/*`; `/recipient/indicator-packages/*`; `/provider/tasks/*`; `/provider/submissions/*` | AT-041; AT-060; AT-063; AT-064 |
| FR-XCH-001 | §3.1–3.3; §4.7–4.8; §8.3–8.5; §11.2; §6.2–6.3 | Exchange & Reporting module | `disclosure_authorisations`; `projection_profiles`; `projection_runs`; `issued_packages`; `imported_packages`; `provider_submissions` | `Disclosure.Authorise`; `Projection.Run`; `Package.Issue/Import`; `ProviderSubmission.Create`; `Submission.Review` / corresponding events | `/exchange/disclosures/*`; `/exchange/projection-profiles/*`; `/exchange/projection-runs/*`; `/exchange/packages/*`; `/recipient/projections/*`; `/recipient/packages/*`; `/recipient/indicator-packages/*`; `/provider/submissions/*` | AT-028; AT-042; AT-055; AT-063; AT-064 |
| FR-XCH-002 | §3.1–3.3; §4.7–4.8; §8.3–8.5; §11.2; §6.2–6.3 | Exchange & Reporting module | `disclosure_authorisations`; `projection_profiles`; `projection_runs`; `issued_packages`; `imported_packages`; `provider_submissions` | `Disclosure.Authorise`; `Projection.Run`; `Package.Issue/Import`; `ProviderSubmission.Create`; `Submission.Review` / corresponding events | `/exchange/disclosures/*`; `/exchange/projection-profiles/*`; `/exchange/projection-runs/*`; `/exchange/packages/*`; `/recipient/projections/*`; `/recipient/packages/*`; `/recipient/indicator-packages/*`; `/provider/submissions/*` | AT-042; AT-055 |
| FR-XCH-003 | §3.1–3.3; §4.7–4.8; §8.3–8.5; §11.2; §6.2–6.3 | Exchange & Reporting module | `disclosure_authorisations`; `projection_profiles`; `projection_runs`; `issued_packages`; `imported_packages`; `provider_submissions` | `Disclosure.Authorise`; `Projection.Run`; `Package.Issue/Import`; `ProviderSubmission.Create`; `Submission.Review` / corresponding events | `/exchange/disclosures/*`; `/exchange/projection-profiles/*`; `/exchange/projection-runs/*`; `/exchange/packages/*`; `/recipient/projections/*`; `/recipient/packages/*`; `/recipient/indicator-packages/*`; `/provider/submissions/*` | AT-043 |
| FR-XCH-004 | §3.1–3.3; §4.7–4.8; §8.3–8.5; §11.2; §6.2–6.3 | Exchange & Reporting module | `disclosure_authorisations`; `projection_profiles`; `projection_runs`; `issued_packages`; `imported_packages`; `provider_submissions` | `Disclosure.Authorise`; `Projection.Run`; `Package.Issue/Import`; `ProviderSubmission.Create`; `Submission.Review` / corresponding events | `/exchange/disclosures/*`; `/exchange/projection-profiles/*`; `/exchange/projection-runs/*`; `/exchange/packages/*`; `/recipient/projections/*`; `/recipient/packages/*`; `/recipient/indicator-packages/*`; `/provider/submissions/*` | AT-043; AT-065 |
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
