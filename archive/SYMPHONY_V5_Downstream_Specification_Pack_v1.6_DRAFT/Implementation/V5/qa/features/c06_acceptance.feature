Feature: Symphony V5 C06 — Activity/location/member attribution and shared allocations
  # Generated from PRS v1.6. Scenario text is normative; execution requires step definitions, fixtures and environment.

@AT-004 @DOM-001 @FR-PRJ-006 @FR-ACT-001
Scenario: AT-004 — Project context required
  Given an operational activity request without a project context or shared-allocation root
  When it is submitted
  Then the command is rejected with a deterministic validation result.
  And Assert no partial activity, event or ledger mutation is committed

@AT-009 @FR-ACT-001 @FR-ACT-002 @FR-ACT-003 @FR-OPS-007
Scenario: AT-009 — Activity across multiple locations and members
  Given a project with multiple linked sites
  When one activity is recorded across two sites and involves several assigned members
  Then the activity has multiple location and participant links with attributable quantities/evidence.
  And Assert each member/location contribution can be reported independently

@AT-010 @FR-PRJ-006 @FR-PRJ-007 @FR-ACT-003 @DOM-001 @DOM-008
Scenario: AT-010 — Shared activity allocation across projects
  Given one source activity/resource supports two projects
  When an authorised actor records a shared-allocation record with project allocation lines and basis
  Then the source event is stored once and allocated shares reconcile.
  And Assert duplicate source events are rejected and allocation changes are versioned

@AT-012 @FR-ACT-002 @FR-GEO-001 @FR-OPS-007
Scenario: AT-012 — Activity location must be within project geography
  Given a project with a defined set of sites/areas
  When an activity is submitted against an unlinked location
  Then it is rejected unless an authorised project-site/area association is first created.
  And Assert no location outside project geography is silently accepted

@AT-032 @FR-ACT-001 @FR-ACT-002 @FR-ACT-003
Scenario: AT-032 — Activity allocated across several sites and members
  Given a project spanning two sites and several assigned members
  When an activity is recorded across both sites
  Then the activity has separate location and member participation links with quantities and evidence.
  And Assert a location outside the project geography is rejected

@AT-033 @FR-ACT-003 @FR-PRJ-007 @FR-FIN-003
Scenario: AT-033 — Member contributions and shared costs reconcile
  Given member contributions and shared project costs
  When allocation lines are posted using a declared basis
  Then member/project/location totals reconcile to the source quantity or amount.
  And Assert unallocated residuals are visible and cannot be silently dropped
