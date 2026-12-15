Feature: Symphony V5 P01 — Legal/operational requirement catalogue and applicability
  # Generated from PRS v1.6. Scenario text is normative; execution requires step definitions, fixtures and environment.

@AT-048 @FR-CMP-001 @FR-CMP-002 @FR-CMP-003 @FR-CMP-004 @FR-CMP-005 @FR-CMP-006 @FR-CMP-007
Scenario: AT-048 — Compliance catalogue preserves source and applicability
  Given requirements from statutory, lender, buyer and sponsor sources
  When applicability is evaluated for different legal forms
  Then source, authority, effective date, category and status remain distinct.
  And Assert a complete checklist is not labelled legally compliant without the required authority
