Feature: Symphony V5 A01 — Architecture baseline, repository status, requirement/test traceability and CI trace gate
  # Version: v2.0 DRAFT. Derived from PRS §13 and §14.3 and SDD §15–16.
  # Scenarios are normative acceptance contracts. Execution requires step definitions, fixtures and environment.

@AT-070 @NFR-MAINT-001
Scenario: AT-070 — Requirement-to-test-to-work-package traceability is complete
  Given the complete PRS requirement and scenario catalogue
  When the traceability validator runs
  Then every FR/NFR/DOM/security requirement maps to at least one acceptance scenario or NFR acceptance test, every scenario has one owning executable card, and no orphan IDs remain
  And assert the validator fails on an orphan requirement, scenario, test or card.

@AT-071 @NFR-MAINT-001 @NFR-AUD-001
Scenario: AT-071 — Repository implementation status is not inferred from specification presence
  Given the supplied Prototype.zip repository baseline
  When V5 implementation status is classified
  Then only capabilities supported by actual Phase 1 code/test evidence are labelled implemented; the V5 multi-site/project/activity/exchange model remains specified/not implemented
  And assert no V5 project/site/activity migration or implementation is claimed without source evidence.

@AT-083 @SEC-ACC-006 @NFR-AUD-001 @NFR-OBS-001
Scenario: AT-083 — Access, disclosure and privileged-action audit completeness
  Given user access, projection runs, exports/imports, consent changes, permission grants/revocations, policy activations and privileged commands
  When the audit report is generated
  Then each material event has actor, tenant, purpose, time, resource, action, result and version
  And assert prohibited PII/secrets are not copied into logs and no material access/disclosure event is missing.

@NAT-004 @NFR-AUD-001
Scenario: NAT-004 — NFR-AUD-001
  Given representative material commands
  When commands are retried, replayed and inspected
  Then actor, time, source, authority, version and idempotency are preserved
  And Zero duplicate business effects; 100% required audit fields

@NAT-016 @NFR-MAINT-001
Scenario: NAT-016 — NFR-MAINT-001
  Given all requirement, scenario, test and card manifests
  When the trace validator runs in CI
  Then every requirement maps to an acceptance test, every scenario has one owner card and evidence slot, and IDs are unique
  And Zero orphan requirements/scenarios/cards/evidence references

# Provenance: Symphony V5 v2.0 draft PRS/SDD and master traceability matrix; generated/revised 14 December 2026; DRAFT_PENDING_REVIEW; specification only, not test execution evidence.
