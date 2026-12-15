Feature: Symphony V5 C02 — Project lifecycle, project/site/area cardinality and project funding separation
  # Generated from PRS v1.6. Scenario text is normative; execution requires step definitions, fixtures and environment.

@AT-006 @FR-PRJ-003 @FR-PRJ-004 @FR-GEO-001 @DOM-002
Scenario: AT-006 — One project across multiple non-contiguous member farms
  Given three non-contiguous member-farm Site records in one cooperative tenant
  When an authorised actor links all three to one project with valid use authority
  Then the project operates across all three sites.
  And Assert no single-anchor constraint or requirement for contiguity

@AT-007 @FR-PRJ-004 @FR-GEO-001 @DOM-003 @DOM-004
Scenario: AT-007 — One site used by multiple projects
  Given one site with separately demarcated areas
  When two distinct projects link to that site/areas
  Then both projects are valid and remain separately owned and scoped.
  And Assert one project’s costs, stock and activities do not leak to the other

@AT-030 @FR-PRJ-003 @FR-PRJ-004 @FR-GEO-001 @FR-GEO-002
Scenario: AT-030 — Multi-site project activation
  Given a draft project
  When it is linked to two or more non-contiguous sites/areas with valid authority and activated
  Then activation succeeds; when any required location lacks authority, activation is blocked for that scope.
  And Assert zero sites is allowed only in draft and no exactly-one-anchor rule exists

@AT-061 @FR-PRJ-004 @FR-PRJ-005 @FR-PRJ-007
Scenario: AT-061 — Same site supports distinct projects and funding
  Given a cooperative site used for a chilli project and a separately funded dairy project
  When both projects link to the same site/areas
  Then each retains separate owner, funding, budget, assets, activities and outcomes.
  And Assert shared equipment/costs require explicit allocation

@AT-079 @FR-PRJ-008 @FR-PRJ-009 @FR-PRJ-010
Scenario: AT-079 — Project lifecycle and project-specific access policy
  Given a cooperative project linked to multiple sites and explicitly assigned members
  When the project transitions through planned, active, paused, completed and closed states
  Then transition rules and project-specific access policies are enforced.
  And Assert invalid transitions are rejected; project closure preserves assignments, evidence and activity history
