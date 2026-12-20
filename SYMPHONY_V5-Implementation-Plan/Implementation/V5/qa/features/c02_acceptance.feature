Feature: Symphony V5 C02 — Project lifecycle, project/site/area cardinality and project funding separation
  # Version: v2.0 DRAFT. Derived from PRS §13 and §14.3 and SDD §15–16.
  # Scenarios are normative acceptance contracts. Execution requires step definitions, fixtures and environment.

@AT-006 @FR-PRJ-003 @FR-PRJ-004 @FR-GEO-001 @DOM-002 @DOM-010
Scenario: AT-006 — One project across multiple non-contiguous member-farm activity hubs
  Given a cooperative project creator with a separately recorded qualifying contiguous core site of at least 5 ha and three non-contiguous member-farm Site records
  When an authorised actor links the core site and the three farms to one project with valid use authority and marks the farms as activity hubs
  Then the project operates across all three hubs while eligibility is assessed only against the core site
  And assert no single-anchor constraint; hubs are excluded from the threshold calculation and retain their own activity-use authority.

@AT-007 @FR-PRJ-004 @FR-GEO-001 @DOM-003 @DOM-004
Scenario: AT-007 — One site used by multiple projects
  Given one site with separately demarcated areas
  When two distinct projects link to that site/areas
  Then both projects are valid and remain separately owned and scoped
  And assert each project retains its own separately recorded funding arrangement and project-site association; costs, stock and activities remain in the AT-061/WP-V5-03/WP-V5-06 integrated acceptance scope.

@AT-030 @FR-PRJ-003 @FR-PRJ-004 @FR-GEO-001 @FR-GEO-002 @DOM-010
Scenario: AT-030 — Multi-site project activation
  Given a draft project whose creating profile has passed the contiguous-core-site eligibility assessment
  When it is linked to two or more non-contiguous activity-hub sites/areas with valid use authority and activated
  Then activation succeeds; when the qualifying core site is absent or any required operating location lacks authority, activation is blocked for the relevant reason/scope
  And assert zero sites is allowed only in draft, no exactly-one-anchor rule exists, and hubs do not contribute to the 5 ha calculation.

@AT-061 @FR-PRJ-004 @FR-PRJ-005 @FR-PRJ-007
Scenario: AT-061 — Same site supports distinct projects and funding
  Given a cooperative site used for a chilli project and a separately funded dairy project
  When both projects link to the same site/areas
  Then each retains separate owner, funding, budget, assets, activities and outcomes
  And assert shared equipment/costs require explicit allocation.

@AT-079 @FR-PRJ-008 @FR-PRJ-009 @FR-PRJ-010
Scenario: AT-079 — Project lifecycle and project-specific access policy
  Given a cooperative project linked to multiple sites and explicitly assigned members
  When the project transitions through planned, active, paused, completed and closed states
  Then transition rules and project-specific access policies are enforced
  And assert invalid transitions are rejected; project closure preserves assignments, evidence and activity history.

# Provenance: Symphony V5 v2.0 draft PRS/SDD and master traceability matrix; generated/revised 14 December 2026; DRAFT_PENDING_REVIEW; specification only, not test execution evidence.
