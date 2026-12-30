Feature: Symphony V5 B03 — Member self-attestation and cooperative field verification
  # Version: v2.0 DRAFT. Derived from PRS §13 and §14.3 and SDD §15–16.
  # Scenarios are normative acceptance contracts. Execution requires step definitions, fixtures and environment.

@AT-014 @FR-ID-006 @FR-ID-012 @FR-EVD-001 @FR-EVD-002
Scenario: AT-014 — Member self-attestation
  Given an enrolled member
  When the member uploads household/livestock/asset/location information
  Then each claim is labelled self-attested and records the submitter, time, source/channel and evidence version
  And assert no verification state is created by upload or acceptance alone.

@AT-015 @FR-ID-013 @FR-EVD-006
Scenario: AT-015 — Cooperative field-office internal verification
  Given a self-attested member claim and an authorised cooperative field verifier
  When the verifier records a check with method/evidence/result
  Then assurance becomes cooperative_internal_verified and retains the original self-attestation
  And assert the UI never labels this independent verification.

@AT-023 @FR-ID-006 @FR-ID-012 @FR-ID-013
Scenario: AT-023 — Member profile claim lifecycle
  Given self-attested profile claims
  When cooperative staff request review
  Then claims move through pending_review and internal verification states without overwriting the original assertion
  And assert disputed/rejected claims remain visible with reason and history.

@AT-085 @FR-ID-010 @FR-ID-006 @SEC-ACC-002
Scenario: AT-085 — Resolve person-enterprise authority for role and evaluation time
  Given a person-enterprise authority relationship with an exact evidence version and effective period
  When authority is evaluated for a requested role and time
  Then only an undisputed, supported, unrevoked relationship effective at that time authorizes the action
  And assert future, expired, revoked, disputed, unsupported and conflicting relationships fail closed without arbitrary selection.

# Provenance: Symphony V5 v2.0 draft PRS/SDD and master traceability matrix; generated/revised 14 December 2026; DRAFT_PENDING_REVIEW; specification only, not test execution evidence.
