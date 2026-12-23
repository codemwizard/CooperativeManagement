Feature: Symphony V5 X01 — Source projections, package exchange, institutional/TA workflows and indicator aggregation
  # Version: v2.0 DRAFT. Derived from PRS §13 and §14.3 and SDD §15–16.
  # Scenarios are normative acceptance contracts. Execution requires step definitions, fixtures and environment.


@AT-028 @FR-ID-019 @FR-PRJ-011 @FR-XCH-001 @SEC-ACC-003 @FR-PRJ-009
Scenario: AT-028 — Non-member project affiliation and projection
  Given a non-member enterprise selects one project for cooperative observation
  When the source tenant authorises a projection
  Then the cooperative receives only the selected allow-listed projection in its own workspace
  And assert no source tenant login, raw record browser or cross-tenant reference is created.

@AT-042 @FR-XCH-001 @FR-XCH-002
Scenario: AT-042 — Authorised snapshot package is recipient-owned
  Given an approved source disclosure
  When the source tenant issues a snapshot package and the recipient imports it
  Then the recipient stores an independent copy with source provenance and no live foreign key to origin records
  And assert refresh creates a new package/import version.

@AT-043 @FR-XCH-003 @FR-XCH-004
Scenario: AT-043 — Package tampering and revocation are enforced
  Given a package with invalid integrity or a revoked disclosure authorisation
  When import or a new issue is attempted
  Then tampered package import and future issuance are rejected
  And assert an already imported recipient-owned copy is not falsely reported as erased.

@AT-054 @FR-TA-003 @FR-TA-005
Scenario: AT-054 — TA output review and attribution
  Given a provider submits remediation output
  When the cooperative reviews it
  Then it can accept, dispute or request correction; entered-by, confirmed-by and reviewer are distinct
  And assert provider submission does not mutate source records or become beneficiary attestation.

@AT-055 @FR-XCH-001 @FR-XCH-002 @FR-EXT-008
Scenario: AT-055 — Cross-cooperative indicator aggregation uses imported copies
  Given indicator packages issued by several cooperative tenants
  When a sponsor/aggregation tenant imports them and calculates cohort indicators
  Then aggregation uses only imported recipient-owned copies and preserves each source package’s provenance/version
  And assert no source tenant query or cross-tenant join occurs.

@AT-063 @FR-PRJ-011 @FR-TEN-001 @FR-XCH-001
Scenario: AT-063 — Live source-generated projection for external institution
  Given an external institution with a valid disclosure authorisation
  When it requests an approved projection
  Then the source tenant’s reporting service executes the predefined allow-listed report under its own restricted identity and returns only the derived projection
  And assert recipient has no source-tenant principal, raw table access or arbitrary SQL capability.

@AT-064 @FR-XCH-001 @FR-EVD-002 @FR-TEN-001 @SEC-ACC-003 @SEC-ACC-005
Scenario: AT-064 — Projection minimisation, lineage and audit
  Given a projection profile and a source dataset
  When the projection is generated
  Then only approved fields/aggregations are returned with report version, source coverage, freshness, limitations and disclosure audit reference
  And assert raw PII and source row identifiers are excluded unless expressly authorised.

@AT-065 @FR-XCH-004 @FR-EXT-005
Scenario: AT-065 — Projection revocation and recipient-copy non-recall
  Given an active projection authorisation and a previously imported package
  When the source tenant revokes the authorisation
  Then future live retrieval and package issuance are denied and source-controlled caches are invalidated
  And assert the recipient-owned imported package remains in recipient control and is not falsely claimed deleted.

@AT-066 @FR-PRJ-012 @FR-TA-001 @FR-TA-002 @FR-TA-003 @FR-TA-004 @SEC-ACC-004 @DOM-007
Scenario: AT-066 — Provider remediation return workflow
  Given NABII or a DFI identifies a remediation/verification need and assigns a TA/VVB provider
  When the institution issues a scope-bounded projection and the provider reviews it and submits a proposed solution/finding through its own tenant workspace
  Then the submission appears in the cooperative’s own workflow for review and application
  And assert the provider user has no source-tenant account or direct source-record access and cooperative acceptance/rejection is explicit
  And assert separation restrictions are selected from the activity’s versioned assurance policy profile rather than applied as a global default
  And assert a Zambia carbon credit activity governed by SI No. 5 of 2026 regulation 26 cannot disable the same-activity validation/verification prohibition
  And assert a small-ticket enterprise activity with no applicable separation rule records verifier history without a default reuse block
  And assert the assignment and returned finding preserve provider identity, activity, exact evidence version, scope, team roles, applicable accreditation/registration evidence, conflict declarations and independent-review attribution.

@AT-074 @FR-EXT-006 @FR-FIN-008 @FR-FIN-009
Scenario: AT-074 — Lender evidence dossier and decision independence
  Given an enterprise evidence dossier and proposed financing assumptions
  When a lender requests evidence and records its assessment/decision status
  Then the lender remains the decision-maker and every assumption is tagged as user-entered, partner-provided, verified or illustrative
  And assert Symphony generates no credit score, creditworthiness rating or approval prediction.

@AT-075 @FR-EXT-009 @FR-TA-001 @FR-TA-002 @SEC-ACC-004
Scenario: AT-075 — Institutional affiliation does not grant access
  Given an enterprise/institutional affiliation agreement
  When an external institution or provider is affiliated
  Then only a separately authorised project projection/task is made available through the recipient workspace
  And assert affiliation alone grants no source-tenant login, project browse, source edit, guarantee or liability.

@NAT-015 @NFR-PORT-001
Scenario: NAT-015 — NFR-PORT-001
  Given a tenant export with a manifest
  When it is imported/verified in an independent test environment
  Then record counts, object digests, provenance and schema versions reconcile
  And 100% in-scope manifest/count/digest reconciliation; export scope must be approved

# Provenance: Symphony V5 v2.0 draft PRS/SDD and master traceability matrix; generated/revised 14 December 2026; DRAFT_PENDING_REVIEW; specification only, not test execution evidence.
