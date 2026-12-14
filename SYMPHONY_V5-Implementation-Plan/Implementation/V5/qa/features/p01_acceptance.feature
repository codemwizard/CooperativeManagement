Feature: Symphony V5 P01 — Legal/operational requirement catalogue and applicability
  # Version: v2.0 DRAFT. Derived from PRS §13 and §14.3 and SDD §15–16.
  # Scenarios are normative acceptance contracts. Execution requires step definitions, fixtures and environment.

@AT-048 @FR-CMP-001 @FR-CMP-002 @FR-CMP-003 @FR-CMP-004 @FR-CMP-005 @FR-CMP-006 @FR-CMP-007
Scenario: AT-048 — Compliance catalogue preserves source and applicability
  Given requirements from statutory, lender, buyer and sponsor sources
  When applicability is evaluated for different legal forms
  Then source, authority, effective date, category and status remain distinct
  And assert a complete checklist is not labelled legally compliant without the required authority.

# Provenance: Symphony V5 v2.0 draft PRS/SDD and master traceability matrix; generated/revised 14 December 2026; DRAFT_PENDING_REVIEW; specification only, not test execution evidence.
