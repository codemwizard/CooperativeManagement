Feature: Symphony V5 G01 — Governance, company authority and server-side audio workflow
  # SDD design contract: tenant-local `candidate_decisions` and `transcript_review_events`; `Transcript.Review` / `TranscriptReviewed`; human review binds to the exact derived transcript version, and candidate decisions remain drafts until authorised approval.
  # Version: v2.0 DRAFT. Derived from PRS §13 and §14.3 and SDD §15–16.
  # Scenarios are normative acceptance contracts. Execution requires step definitions, fixtures and environment.

@AT-045 @FR-GVC-002 @FR-GVC-003
Scenario: AT-045 — Signing mandate and delegation limits
  Given a company signing mandate with amount and subject limits and an expiry
  When the named signer submits one in-scope request and one request above the mandate amount
  Then the in-scope request is accepted and the over-limit request is denied
  And each decision cites the exact mandate version.

@AT-046 @FR-GVC-003 @FR-GOV-001 @SEC-ACC-008
Scenario: AT-046 — Company and cooperative authority remain separate
  Given a person with a cooperative chair appointment and a company director authority record
  When the person records company governance and attempts company policy authority for a cooperative
  Then company governance succeeds and the cross-legal-form policy action is rejected
  And cooperative office and company authority remain separate.

@AT-049 @FR-ID-008 @FR-GOV-001 @FR-GVC-003
Scenario: AT-049 — Legal-form governance profiles remain distinct
  Given a cooperative, limited company and another organisation
  When each configures governance
  Then each uses its own legal-form profile and authority vocabulary while sharing only generic workflow mechanics
  And assert cooperative quorum/office rules do not automatically govern company board decisions.

@AT-067 @FR-GOV-003 @FR-GOV-004 @NFR-I18N-001
Scenario: AT-067 — Audio capture offline and processing server-side
  Given an original meeting audio file captured offline
  When the client uploads only the original bytes to the server
  Then the server preserves the original and creates a queued processing job with provider configuration state
  And assert client-supplied transcript text cannot be accepted as a processed output.

@AT-068 @FR-GOV-005 @FR-GOV-006 @FR-GOV-007 @FR-GOV-008 @FR-GOV-010
Scenario: AT-068 — Original audio, translation and human approval chain
  Given a synthetic server-side audio job and deterministic processing fixture
  When a server processor appends transcript and translation versions and a human reviews one exact version
  Then original bytes and prior versions remain preserved and review binds to the selected version
  And assert unreviewed candidate decisions cannot change permissions, obligations or resolutions.

@AT-069 @FR-GVC-001 @FR-GVC-002 @FR-GVC-003 @FR-GOV-001
Scenario: AT-069 — Company governance uses company-specific authority
  Given a company director and a cooperative member without a company appointment
  When each attempts to record a company governance profile
  Then the company director is accepted and the cooperative-only member is denied
  And the accepted profile uses company-specific authority and remains versioned.

@AT-080 @FR-GOV-009
Scenario: AT-080 — Approved governance decision activates versioned policy
  Given a candidate decision extracted from approved meeting material
  When an authorised governance body approves a versioned policy with scope, effective date and precedence
  And assert candidate or unapproved AI-extracted text cannot activate policy or change permissions.
  Then the policy becomes active and prior versions remain auditable

@NAT-013 @NFR-I18N-001
Scenario: NAT-013 — NFR-I18N-001
  Given agreed Nyanja and Chewa audio/text corpora across representative noise and dialect strata
  When server-side processing runs
  Then transcript/translation errors and critical names/numbers are measured and human review is completed
  And Accuracy threshold and corpus approval remain open; no production accuracy claim before sign-off

# Provenance: Symphony V5 v2.0 draft PRS/SDD and master traceability matrix; generated/revised 14 December 2026; DRAFT_PENDING_REVIEW; specification only, not test execution evidence.
