Feature: Symphony V5 C03 — Project-member assignment and versioned contribution scope
  # Version: v2.0 DRAFT. Derived from PRS §13 and §14.3 and SDD §15–16.
  # Scenarios are normative acceptance contracts. Execution requires step definitions, fixtures and environment.

@AT-005 @FR-ID-014 @FR-ID-015 @FR-ID-016 @SEC-ACC-002 @FR-PRJ-009 @FR-PRJ-010
Scenario: AT-005 — Cooperative project ownership and assignment
  Given a cooperative-owned project and eligible members
  When an authorised cooperative officer assigns selected members with roles and scopes
  Then the project remains cooperative-owned and only assigned members receive their defined capabilities
  And attempt project administration and scope modification as a member and assert denial.

@AT-008 @FR-ID-014 @FR-ID-016 @FR-ACT-002 @DOM-006 @FR-PRJ-010
Scenario: AT-008 — Member participation in multiple projects
  Given one member and two cooperative projects
  When the member is assigned to each with different roles/scopes
  Then two independent assignments exist and each controls only its own project context
  And end one assignment and assert the other remains active.

@AT-025 @FR-ID-014 @FR-ID-015 @FR-ID-016 @FR-PRJ-010
Scenario: AT-025 — Cooperative project assignment and member workspace
  Given a cooperative project with selected members
  When assignments are activated
  Then the project appears in each assigned member workspace as cooperative-owned with the exact role and scope
  And assert unassigned members cannot open the project workspace.

@AT-026 @FR-SCP-001 @FR-SCP-002 @FR-SCP-003 @FR-SCP-005 @FR-PRJ-010
Scenario: AT-026 — Versioned contribution scope enforcement
  Given an assignment with a typed scope for activity classes, record types, operations, locations and agreement basis
  When an in-scope action is submitted
  Then it succeeds and records the scope version; out-of-scope or administrative actions are denied
  And attempt read/create/update/admin actions across allowed and denied dimensions.

@AT-034 @FR-SCP-002 @FR-SCP-005 @FR-PRJ-010
Scenario: AT-034 — Contribution scope versioning
  Given an active assignment and scope version 1
  When an authorised officer changes the scope
  Then version 1 remains immutable and version 2 becomes effective at the declared time
  And assert actions before and after the change reference the correct scope version.

@AT-035 @FR-SCP-004 @NFR-OFF-001 @NFR-OFF-002 @FR-PRJ-010
Scenario: AT-035 — Revoked assignment and offline commands
  Given an active assignment and scope version 1
  And a member captures a command offline before the assignment is revoked
  When the command syncs
  Then it is re-authorised against current scope and rejected/quarantined if no longer permitted
  And assert no material effect is committed and the original submission remains auditable.

@AT-062 @FR-ID-018 @FR-ID-019 @DOM-006 @SEC-ACC-002
Scenario: AT-062 — Member-owned project inside cooperative tenant is observable but not cooperative-owned
  Given a cooperative member who creates a permitted project under the member operating profile inside the cooperative tenant
  When the cooperative workspace displays it
  Then it is observable by default but remains member-owned and distinct from cooperative projects
  And assert the cooperative does not gain ownership, guarantee or blanket administrative authority.

# Provenance: Symphony V5 v2.0 draft PRS/SDD and master traceability matrix; generated/revised 14 December 2026; DRAFT_PENDING_REVIEW; specification only, not test execution evidence.
