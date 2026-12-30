Feature: Symphony V5 B01 — Person identity, cooperative membership and member operating profile
  # Version: v2.0 DRAFT. Derived from PRS §13 and §14.3 and SDD §15–16.
  # Scenarios are normative acceptance contracts. Execution requires step definitions, fixtures and environment.

@AT-001 @FR-ID-001 @FR-ID-004 @DOM-005
Scenario: AT-001 — Cooperative member enrolment
  Given a cooperative tenant and a new person with valid identity evidence
  When an authorised enrolment actor approves membership
  Then one tenant-local person record, one membership and one member operating profile exist; no legal enterprise, project, site, area or assignment exists
  And retry the same command with the same idempotency key and assert no duplicate records.

@AT-002 @FR-ID-005 @FR-ONB-001 @FR-ONB-006
Scenario: AT-002 — Informal farmer/member onboarding
  Given a person without PACRA business-name registration or TPIN
  When the person is enrolled as a cooperative member
  Then the member operating profile is created and marked unregistered/provisional without a PACRA/legal-entity claim
  And assert no company-only checklist blocks enrolment.

@AT-056 @FR-ID-001 @FR-ID-002 @FR-ID-010 @FR-GVC-001
Scenario: AT-056 — Person identity and legal entity identity are distinct
  Given a person identified by NRC/passport and a registered company or business profile identified by its applicable registration evidence
  When both are enrolled
  Then the person and enterprise records remain distinct and linked only through an authorised relationship
  And assert the company registration number is not stored as a person identifier and person NRC/passport is not used as the company primary key.

@AT-057 @FR-ID-004 @FR-ID-005 @FR-SCP-001
Scenario: AT-057 — Member operating profile is not a registered sole proprietor
  Given a person enrolled as a cooperative member without PACRA business-name registration
  When the default member operating profile is created
  Then it remains within the cooperative tenant, supports configured farmer operations and carries no registered legal-enterprise status or mandatory formalisation path
  And assert no separate enterprise tenant or PACRA number is fabricated.

@AT-084 @FR-ID-012 @FR-ID-015 @FR-ONB-001 @SEC-ACC-001
Scenario: AT-084 — Bind a member account to its existing member profile
  Given an authenticated account and its existing member person/profile in one tenant
  When the account binding is confirmed and the same request is retried
  Then the account resolves to the existing profile without creating a second person, membership, profile, enterprise or tenant
  And assert cross-tenant conflicts are rejected and unlinking revokes future access while retaining history.

# Provenance: Symphony V5 v2.0 draft PRS/SDD and master traceability matrix; generated/revised 14 December 2026; DRAFT_PENDING_REVIEW; specification only, not test execution evidence.
