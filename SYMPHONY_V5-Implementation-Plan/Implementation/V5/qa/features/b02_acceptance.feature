Feature: Symphony V5 B02 — Legal-form onboarding, business-name/company/other-organisation profiles and role delegation
  # Version: v2.0 DRAFT. Derived from PRS §13 and §14.3 and SDD §15–16.
  # Scenarios are normative acceptance contracts. Execution requires step definitions, fixtures and environment.

@AT-003 @FR-ID-009 @FR-ID-010 @FR-ONB-001 @FR-ONB-002
Scenario: AT-003 — Registered business-name/sole-proprietor profile
  Given a natural person with PACRA business-name registration evidence
  When the business profile is enrolled separately
  Then the person and registered business profile are separate linked records and the platform assigns the configured separate tenant/workspace
  And assert the system does not label the business name as a body corporate.

@AT-021 @FR-ID-009 @FR-ID-011 @FR-ONB-001 @FR-ONB-003
Scenario: AT-021 — Independent legal-form onboarding
  Given a company or other legal organisation applicant
  When onboarding is completed
  Then the correct registrar/legal-form path, authorised representatives and governance profile are recorded without creating cooperative membership by default
  And assert only applicable documents are required.

@AT-027 @FR-ID-011 @FR-ID-017
Scenario: AT-027 — Independent self-enrolment without project
  Given an independent applicant
  When legal-form onboarding completes
  Then no project, site, plot, activity area or assignment exists until Create Project is invoked
  And assert project count remains zero.

@AT-044 @FR-GVC-001 @FR-ONB-003 @SEC-ACC-005
Scenario: AT-044 — Beneficial ownership information is restricted
  Given a company beneficial-owner record and a purpose-scoped visibility grant
  When a granted viewer and an ungranted director view the ownership profile for that purpose
  Then the granted viewer sees only the fields allowed by the grant and the ungranted director is denied
  And each access decision is recorded with its purpose and allowed-field set.

@AT-047 @FR-ONB-004 @FR-ONB-005 @FR-CMP-002
Scenario: AT-047 — Bank-account mismatch and consent gate
  Given an applicant bank account whose holder does not match the relevant entity and a credit-bureau request without valid consent
  When the lender workflow advances
  Then the mismatch is flagged and no bureau check is initiated
  And assert consent is recipient/product/purpose-specific.

@AT-050 @FR-ID-007 @FR-GVC-002
Scenario: AT-050 — Owner role delegation and revocation
  Given an owner-authorised role delegation
  When it is issued and later revoked
  Then the delegate can act only within the effective scope/period and loses future authority on revocation
  And assert historical actions remain attributable to the delegation version.

@AT-058 @FR-ID-009 @FR-ID-011 @FR-ONB-002 @FR-GVC-001
Scenario: AT-058 — Other legal organisation uses its competent registrar evidence
  Given an NGO, non-profit, association or SPV applicant
  When onboarding is selected
  Then the system requests the registration/constituting evidence appropriate to its actual legal form and registrar
  And assert PACRA registration is not universally required for forms registered elsewhere.

@AT-081 @FR-ID-003
Scenario: AT-081 — Cooperative organisation onboarding and authority
  Given a cooperative applicant
  When its registration evidence, authorised representatives and initial governance authority are recorded
  Then the cooperative tenant is provisioned only after the required onboarding checks and the source/authority of each representative is retained
  And assert an unauthorised person cannot create or administer the cooperative tenant.

# Provenance: Symphony V5 v2.0 draft PRS/SDD and master traceability matrix; generated/revised 14 December 2026; DRAFT_PENDING_REVIEW; specification only, not test execution evidence.
