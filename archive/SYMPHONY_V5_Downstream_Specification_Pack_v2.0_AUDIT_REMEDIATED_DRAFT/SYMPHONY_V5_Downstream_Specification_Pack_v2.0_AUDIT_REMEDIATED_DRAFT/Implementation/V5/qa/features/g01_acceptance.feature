Feature: Symphony V5 G01 — Governance, company authority and server-side audio workflow
  # SDD design contract: tenant-local `candidate_decisions` and `transcript_review_events`; `Transcript.Review` / `TranscriptReviewed`; human review binds to the exact derived transcript version, and candidate decisions remain drafts until authorised approval.
  # Version: v2.0 DRAFT. Derived from PRS §13 and §14.3 and SDD §15–16.
  # Scenarios are normative acceptance contracts. Execution requires step definitions, fixtures and environment.

@AT-045 @FR-GVC-002 @FR-GVC-003
Scenario: AT-045 — Signing mandate and delegation limits
  Given the deterministic synthetic fixture and required actor are established
  When the specified command or workflow is executed
  Then Given a company signing mandate with amount/subject limits and an expiry, when an actor signs within scope it is accepted and when the actor exceeds the mandate or acts after expiry it is denied
  And assert the decision cites the exact mandate version.

@AT-046 @FR-GVC-003 @FR-GOV-001 @SEC-ACC-008
Scenario: AT-046 — Company and cooperative authority remain separate
  Given a person who holds a cooperative office and is also a company director
  When the person attempts to exercise cooperative authority on behalf of the company or company authority on behalf of the cooperative without a valid appointment
  Then the action is denied
  And assert separate authority records are required.

@AT-049 @FR-ID-008 @FR-GOV-001 @FR-GVC-003
Scenario: AT-049 — Legal-form governance profiles remain distinct
  Given a cooperative, limited company and another organisation
  When each configures governance
  Then each uses its own legal-form profile and authority vocabulary while sharing only generic workflow mechanics
  And assert cooperative quorum/office rules do not automatically govern company board decisions.

@AT-067 @FR-GOV-003 @FR-GOV-004 @NFR-I18N-001
Scenario: AT-067 — Audio capture offline and processing server-side
  Given a meeting recording captured while offline
  When the file is uploaded
  Then only server-side processing jobs create transcript/translation/extraction outputs and each job records provider/model/version and state
  And assert no client-side transcript/translation is accepted as the processed official output.

@AT-068 @FR-GOV-005 @FR-GOV-006 @FR-GOV-007 @FR-GOV-008 @FR-GOV-010
Scenario: AT-068 — Original audio, translation and human approval chain
  Given Nyanja or Chewa meeting audio
  When server-side transcript/English translation and candidate decisions are produced
  Then original audio and original-language material remain preserved and a human reviewer approves the exact output version before policy effect
  And assert unreviewed AI output cannot change permissions, obligations or resolutions.

@AT-069 @FR-GVC-001 @FR-GVC-002 @FR-GVC-003 @FR-GOV-001
Scenario: AT-069 — Company governance uses company-specific authority
  Given a limited company with directors, secretary, shareholders/beneficial owners and board mandates
  When an authorised company decision is recorded
  Then the system applies the company’s own roles, resolution and signing authority
  And assert cooperative offices and member status do not satisfy company authority.

@AT-080 @FR-GOV-009
Scenario: AT-080 — Approved governance decision activates versioned policy
  Given a candidate decision extracted from approved meeting material
  When an authorised governance body approves a versioned policy with scope, effective date and precedence
  Then the policy becomes active and prior versions remain auditable
  And assert candidate or unapproved AI-extracted text cannot activate policy or change permissions.

@NAT-013 @NFR-I18N-001
Scenario: NAT-013 — NFR-I18N-001
  Given agreed Nyanja and Chewa audio/text corpora across representative noise and dialect strata
  When server-side processing runs
  Then transcript/translation errors and critical names/numbers are measured and human review is completed
  And Accuracy threshold and corpus approval remain open; no production accuracy claim before sign-off

# Provenance: Symphony V5 v2.0 draft PRS/SDD and master traceability matrix; generated/revised 14 December 2026; DRAFT_PENDING_REVIEW; specification only, not test execution evidence.
