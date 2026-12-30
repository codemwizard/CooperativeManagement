Feature: Symphony V5 E01 — Evidence provenance, custody, integrity, verification, retention and export
  # SDD design contract: `evidence_legal_holds` and `evidence_disposition_records`; `Evidence.Hold` / `EvidenceHoldPlaced`, `Evidence.ReleaseHold` / `EvidenceHoldReleased`, `Evidence.Dispose` / `EvidenceDisposed`; active holds block disposition and actions bind to exact evidence versions.
  # Version: v2.0 DRAFT. Derived from PRS §13 and §14.3 and SDD §15–16.
  # Scenarios are normative acceptance contracts. Execution requires step definitions, fixtures and environment.

@AT-016 @FR-EVD-006 @FR-EVD-005
Scenario: AT-016 — Independent external verification
  Given a VVB in its own provider tenant has received an institution-authorized, scope-bounded projection for a specific evidence version and the project has a versioned assurance policy profile
  When the VVB submits a verification finding through its provider workspace and the source institution imports the submission
  Then the result is independently_verified with provider, authority, method, criteria, time, exact evidence version and limitations
  And the policy profile determines whether registration/accreditation and validation/verification separation restrictions apply, while required authority, scope, independence and conflict controls are checked
  And the VVB user has no source-tenant account or direct source evidence access.

@AT-017 @FR-EVD-001 @FR-EVD-002 @FR-EVD-003
Scenario: AT-017 — Evidence provenance and derivation
  Given an original evidence object and a derived report/transcript
  When the derivation is recorded
  Then the derivation API returns a response
  And assert provenance identifies source entity, processing activity, responsible agent, tool/version and output, and can be exported and reconstructed.
  And cross-tenant source references and incomplete provenance are rejected without partial writes.

@AT-018 @FR-EVD-003 @FR-EVD-007
Scenario: AT-018 — Evidence correction and dispute
  Given an accepted evidence version that requires correction or is disputed
  When a correction/dispute is recorded
  Then the original version remains immutable and a linked new version/state records actor, reason and time
  And assert historical findings continue to point to the exact evidence version reviewed.
  And the discrepancy is reviewed by an authorised cooperative field verifier

@AT-020 @FR-EVD-008 @FR-EXT-005 @NFR-PORT-001
Scenario: AT-020 — Evidence export and integrity
  Given an authorised evidence export request
  When the export is generated
  Then it includes the selected evidence, provenance, integrity digests, versions, scope, recipient and generation metadata
  And recompute digests and reconcile included record counts.

@AT-024 @FR-EVD-006 @SEC-ACC-008
Scenario: AT-024 — Verifier authority and scope
  Given a project has verifier validation history for an activity, with no assurance profile initially
  When a verification assignment is evaluated for the same project activity and verifier body
  Then no profile, record_only, warn, block and applicable mandatory-rule outcomes are returned and retained with the profile version and rule rationale.

@AT-036 @FR-EVD-002 @FR-EVD-003
Scenario: AT-036 — Derived evidence traces to source and actors
  Given an evidence item derived from multiple source records
  When its provenance is inspected
  Then every source, derivation activity, actor, tool/version and timestamp is identifiable
  And assert missing provenance prevents final acceptance where required.

@AT-037 @FR-EVD-003 @FR-EVD-004
Scenario: AT-037 — Tampering is detected and custody remains append-only
  Given an evidence object with a recorded digest and custody history
  When the stored object is altered
  Then integrity verification fails and records the failed check without rewriting prior custody events
  And assert custody history cannot be updated/deleted by ordinary application roles.

@AT-038 @FR-EVD-005 @FR-GOV-002
Scenario: AT-038 — Attestation requires signer authority
  Given a person attempting to attest/sign an evidence version
  When the person lacks the required identity, capacity or authority for that statement
  Then the attestation is rejected
  And assert authorised signer can attest to the exact version and the proof/authority is retained.

@AT-039 @FR-EVD-007 @SEC-ACC-007
Scenario: AT-039 — Retention, legal hold and disposition
  Given an evidence item whose retention period expires and another item under legal hold
  When the retention evaluator runs
  Then the expired item follows its approved disposition and the held item is retained; both decisions are audited
  And assert no deletion occurs outside the approved retention policy.

@AT-040 @FR-EVD-008 @FR-EXT-005
Scenario: AT-040 — Evidence export supports independent checking
  Given an authorised verifier requests an evidence package
  When it is exported
  Then the package contains the selected evidence versions, provenance, custody, integrity metadata, scope and limitations
  And import/verify outside the source application and reconcile the manifest.

@AT-086 @FR-EVD-001 @FR-EVD-002 @FR-ID-012 @NFR-OFF-001 @NFR-REL-001
Scenario: AT-086 — Evidence acquisition resumes safely and finalizes an immutable version
  Given an authorised tenant actor and a synthetic evidence object with a declared SHA-256 digest
  When the actor opens a resumable evidence acquisition session
  Then the API creates a tenant-bound upload session with a stable idempotency key and staging reference
  And retrying the same idempotency key returns the same session
  When the actor uploads and finalizes the complete evidence object
  Then the API verifies its digest and records one immutable evidence version with custody evidence

@AT-087 @FR-EVD-006 @SEC-ACC-001 @SEC-ACC-002 @SEC-ACC-005
Scenario: AT-087 — Evidence actions require exact version and purpose authority
  Given an actor with a mandate scoped to one evidence item and version
  When the actor evaluates a verification action for its declared assurance purpose
  Then only an active mandate matching tenant, item, version, action, purpose and validity authorizes it
  And a changed version, action or purpose is denied

# Provenance: Symphony V5 v2.0 draft PRS/SDD and master traceability matrix; generated/revised 14 December 2026; DRAFT_PENDING_REVIEW; specification only, not test execution evidence.
