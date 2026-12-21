Feature: Symphony V5 C06 — Activity/location/member attribution and shared allocations
  # Version: v2.0 DRAFT. Derived from PRS §13 and §14.3 and SDD §15–16.
  # Scenarios are normative acceptance contracts. Execution requires step definitions, fixtures and environment.

@AT-004 @DOM-001 @FR-PRJ-006 @FR-ACT-001
Scenario: AT-004 — Project context required
  Given an operational activity request without a project context or shared-allocation root
  When it is submitted
  Then the command is rejected with a deterministic validation result
  And assert no partial activity, event or ledger mutation is committed.

@AT-009 @FR-ACT-001 @FR-ACT-002 @FR-ACT-003 @FR-OPS-007
Scenario: AT-009 — Activity across multiple locations and members
  Given a project with multiple linked sites
  When one activity is recorded across two sites and involves several assigned members
  Then the activity has multiple location and participant links with attributable quantities/evidence
  And assert each member/location contribution can be reported independently.

@AT-010 @FR-PRJ-006 @FR-PRJ-007 @FR-ACT-003 @DOM-001 @DOM-008
Scenario: AT-010 — Shared activity allocation across projects
  Given one source activity/resource supports two projects
  When an authorised actor records a shared-allocation record with project allocation lines and basis
  Then the source event is stored once, allocated shares reconcile, duplicate source events are rejected, and allocation changes are versioned.

@AT-012 @FR-ACT-002 @FR-GEO-001 @FR-OPS-007
Scenario: AT-012 — Activity location must be within project geography
  Given a project with a defined set of sites/areas
  When an activity is submitted against an unlinked location
  Then it is rejected unless an authorised project-site/area association is first created
  And assert no location outside project geography is silently accepted.

@AT-032 @FR-ACT-001 @FR-ACT-002 @FR-ACT-003
Scenario: AT-032 — Activity allocated across several sites and members
  Given a project spanning two sites and several assigned members
  When an activity is recorded across both sites
  Then the activity has separate location and member participation links with quantities and evidence
  And assert a location outside the project geography is rejected.

@AT-033 @FR-ACT-003 @FR-PRJ-007 @FR-FIN-003
Scenario: AT-033 — Member contributions and shared costs reconcile
  Given a project spanning two sites and several assigned members
  When member contributions and shared project costs are recorded using declared bases
  Then member and location quantities reconcile to the activity source and project cost lines reconcile to their source amount
  And assert unallocated residuals are visible and cannot be silently dropped.

# Provenance: Symphony V5 v2.0 draft PRS/SDD and master traceability matrix; generated/revised 14 December 2026; DRAFT_PENDING_REVIEW; specification only, not test execution evidence.
